package app;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api")
public class Api {
  record Account(String username, String password, String mobile) {}
  record CartItem(long id, int quantity) {}

record NewOrder(
    List<CartItem> items,
    String address,
    String payment
) {}
  record Assign(String rider, BigDecimal distanceKm) {}

  // Never select commission columns here: customers and riders see this.
  private static final String ORDERS = "SELECT o.id,m.name item,o.qty,o.total,o.address,o.payment,"
      + "IF(o.paid,'Yes','No') paid,o.status FROM orders o JOIN menu m ON m.id=o.menu_id ";

  private final JdbcTemplate db;
  private final PasswordEncoder enc;
  private final CommissionEngine engine;

  Api(JdbcTemplate db, PasswordEncoder enc, CommissionEngine engine) {
    this.db = db; this.enc = enc; this.engine = engine;
  }

  private static void require(boolean ok, String message) {
    if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
  }

  private void create(Account a, String role) {
  require(a.username() != null && a.username().matches("\\w{3,30}"), "Invalid username");
  require(a.password() != null && a.password().length() >= 8 && a.password().length() <= 72, "Password: 8-72 characters");

  String mobile = null; // riders are saved without a mobile
  if ("CUSTOMER".equals(role)) {
    mobile = a.mobile();
    require(mobile != null && mobile.matches("[6-9]\\d{9}"), "Enter a valid 10-digit mobile number");
    Integer count = db.queryForObject("SELECT COUNT(*) FROM users WHERE mobile=?", Integer.class, mobile);
    require(count != null && count == 0, "Mobile number already registered");
  }

  try {
    db.update("INSERT INTO users(username,password,role,mobile) VALUES(?,?,?,?)",
        a.username(), enc.encode(a.password()), role, mobile);
  } catch (org.springframework.dao.DuplicateKeyException e) {
    require(false, "Username or mobile number already taken");
  }
}

  @PostMapping("/register") void register(@RequestBody Account a) { create(a, "CUSTOMER"); }
  @PostMapping("/admin/riders") void rider(@RequestBody Account a) { create(a, "DELIVERY"); }

  @GetMapping("/me") Map<String, String> me(Authentication auth) {
    return Map.of("role", auth.getAuthorities().iterator().next().getAuthority().substring(5));
  }

  @GetMapping("/menu") List<Map<String, Object>> menu() { return db.queryForList("SELECT * FROM menu"); }

  // Cash on delivery only. Online UPI payments go through PaymentController.
  

@PostMapping("/customer/orders")
@Transactional
void order(@RequestBody NewOrder n, Principal p) {

    require(
        n.items() != null && !n.items().isEmpty(),
        "Your cart is empty"
    );

    require(n.items().size() <= 30,
        "Too many different items");

    require(
        n.address() != null
        && !n.address().isBlank()
        && n.address().length() <= 255,
        "Invalid address"
    );

    require(
        "COD".equals(n.payment()),
        "Choose a valid payment method"
    );

    for (CartItem item : n.items()) {

        require(item.id() > 0,
            "Invalid food item");

        require(
            item.quantity() >= 1
            && item.quantity() <= 20,
            "Invalid quantity"
        );

        int rows = db.update(
            "INSERT INTO orders(customer_id,menu_id,qty,total,address,payment) "
            + "SELECT u.id,m.id,?,m.price*?,?,? "
            + "FROM users u, menu m "
            + "WHERE u.username=? AND m.id=?",

            item.quantity(),
            item.quantity(),
            n.address(),
            n.payment(),
            p.getName(),
            item.id()
        );

        require(rows == 1, "Food item not found");
    }
}


  @GetMapping("/customer/orders") List<Map<String, Object>> mine(Principal p) {
    return db.queryForList(ORDERS + "JOIN users u ON u.id=o.customer_id WHERE u.username=?", p.getName());
  }

 @GetMapping("/delivery/orders") List<Map<String, Object>> assigned(Principal p) {
  return db.queryForList(
      "SELECT o.id,m.name item,o.qty,o.total,o.address,o.payment,"
      + "IF(o.paid,'Yes','No') paid,o.status,"
      + "IF(o.status='ASSIGNED',c.mobile,NULL) mobile "
      + "FROM orders o JOIN menu m ON m.id=o.menu_id "
      + "JOIN users u ON u.id=o.rider_id "
      + "JOIN users c ON c.id=o.customer_id "
      + "WHERE u.username=?", p.getName());
}

  @PostMapping("/delivery/orders/{id}/delivered") void delivered(@PathVariable long id, Principal p) {
    engine.deliver(id, p.getName());
  }

  @GetMapping("/admin/orders") List<Map<String, Object>> all() { return db.queryForList(ORDERS + "ORDER BY o.id DESC"); }

  @PostMapping("/admin/orders/{id}/assign") void assign(@PathVariable long id, @RequestBody Assign a) {
    require(a.distanceKm() != null && a.distanceKm().signum() > 0 && a.distanceKm().intValue() < 50, "Invalid distance");
    // Unpaid online orders cannot be assigned
    int rows = db.update("UPDATE orders o JOIN users u ON u.username=? AND u.role='DELIVERY' "
        + "SET o.rider_id=u.id, o.distance_km=?, o.status='ASSIGNED' "
        + "WHERE o.id=? AND o.status='PLACED' AND (o.payment='COD' OR o.paid)",
        a.rider(), a.distanceKm(), id);
    require(rows == 1, "Check the rider name, order status and payment");
  }

  @GetMapping("/delivery/commissions") List<Map<String, Object>> myCommissions(Principal p) {
  return db.queryForList("SELECT c.order_id,o.distance_km,o.total,c.amount,c.created_at "
      + "FROM commissions c JOIN users u ON u.id=c.rider_id JOIN orders o ON o.id=c.order_id "
      + "WHERE u.username=? ORDER BY c.created_at DESC", p.getName());
}

  @GetMapping("/admin/commissions") List<Map<String, Object>> commissions() {
    return db.queryForList("SELECT c.order_id,u.username rider,o.distance_km,o.total,c.amount,c.created_at "
        + "FROM commissions c JOIN users u ON u.id=c.rider_id JOIN orders o ON o.id=c.order_id ORDER BY c.created_at DESC");
  }

    @PostMapping("/orders/{id}/cancel")
  public ResponseEntity<Void> cancel(@PathVariable long id, Principal p) {
    int rows = db.update(
        "UPDATE orders SET status='CANCELLED' WHERE id=? "
        + "AND customer_id=(SELECT id FROM users WHERE username=?) "
        + "AND status IN ('PLACED','ASSIGNED') "
        + "AND paid IS NOT TRUE",
        id, p.getName());

    require(rows == 1, "This order cannot be cancelled");
    return ResponseEntity.noContent().build();
  }

}