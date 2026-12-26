
package app;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/customer")
public class PaymentController {

    record CartItem(long id, int quantity) {}

    record Checkout(List<CartItem> items, String address) {}

    record Result(
        String razorpay_order_id,
        String razorpay_payment_id,
        String razorpay_signature
    ) {}

    private final JdbcTemplate db;

    @Value("${razorpay.key-id}")
    String keyId;

    @Value("${razorpay.key-secret}")
    String secret;

    PaymentController(JdbcTemplate db) {
        this.db = db;
    }

    private static void require(boolean ok, String message) {
        if (!ok) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, message
            );
        }
    }

    // CREATE ONE RAZORPAY PAYMENT FOR THE COMPLETE CART
    @PostMapping("/pay")
    @Transactional
    public Map<String, Object> pay(
        @RequestBody Checkout checkout,
        Principal p
    ) {

        require(
            checkout.items() != null
            && !checkout.items().isEmpty(),
            "Your cart is empty"
        );

        require(
            checkout.items().size() <= 30,
            "Too many food items"
        );

        require(
            checkout.address() != null
            && !checkout.address().isBlank()
            && checkout.address().length() <= 255,
            "Invalid address"
        );

        BigDecimal total = BigDecimal.ZERO;

        List<Long> orderIds = new ArrayList<>();

        // CREATE ONE DATABASE ORDER FOR EACH CART ITEM
        for (CartItem item : checkout.items()) {

            require(
                item.id() > 0,
                "Invalid food item"
            );

            require(
                item.quantity() >= 1
                && item.quantity() <= 20,
                "Invalid quantity"
            );

            int rows = db.update(
                "INSERT INTO orders(customer_id,menu_id,qty,total,address,payment) "
                + "SELECT u.id,m.id,?,m.price*?,?,'UPI' "
                + "FROM users u, menu m "
                + "WHERE u.username=? AND m.id=?",

                item.quantity(),
                item.quantity(),
                checkout.address(),
                p.getName(),
                item.id()
            );

            require(rows == 1, "Food item not found");

            Long id = db.queryForObject(
                "SELECT LAST_INSERT_ID()",
                Long.class
            );

            orderIds.add(id);

            BigDecimal itemTotal = db.queryForObject(
                "SELECT total FROM orders WHERE id=?",
                BigDecimal.class,
                id
            );

            total = total.add(itemTotal);
        }

        require(
            total.signum() > 0,
            "Invalid payment amount"
        );

        // CREATE ONE RAZORPAY ORDER FOR ALL ITEMS
        Map<?, ?> razorpay = RestClient.create()
            .post()
            .uri("https://api.razorpay.com/v1/orders")
            .headers(h -> h.setBasicAuth(keyId, secret))
            .body(Map.of(
                "amount",
                total.movePointRight(2).longValueExact(),
                "currency",
                "INR",
                "receipt",
                "cart_" + orderIds.get(0)
            ))
            .retrieve()
            .body(Map.class);

        require(
            razorpay != null && razorpay.get("id") != null,
            "Unable to create Razorpay order"
        );

        String razorpayOrderId =
            razorpay.get("id").toString();

        // SAVE SAME RAZORPAY ID FOR EVERY CART ITEM
        for (Long id : orderIds) {

            db.update(
                "UPDATE orders SET razorpay_order_id=? WHERE id=?",
                razorpayOrderId,
                id
            );
        }

        return Map.of(
            "key", keyId,
            "orderId", razorpayOrderId,
            "amount", razorpay.get("amount")
        );
    }

    // VERIFY THE COMPLETE PAYMENT
    @PostMapping("/verify")
    @Transactional
    public void verify(
        @RequestBody Result r,
        Principal p
    ) throws GeneralSecurityException {

        require(
            r.razorpay_order_id() != null
            && r.razorpay_payment_id() != null
            && r.razorpay_signature() != null,
            "Incomplete payment details"
        );

        Mac mac = Mac.getInstance("HmacSHA256");

        mac.init(
            new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
            )
        );

        String expected = HexFormat.of().formatHex(
            mac.doFinal(
                (
                    r.razorpay_order_id()
                    + "|"
                    + r.razorpay_payment_id()
                ).getBytes(StandardCharsets.UTF_8)
            )
        );

        require(
            MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                r.razorpay_signature().getBytes(StandardCharsets.UTF_8)
            ),
            "Payment not verified"
        );

        // MARK ALL ITEMS IN THIS CART AS PAID
        int rows = db.update(
            "UPDATE orders SET paid=TRUE "
            + "WHERE razorpay_order_id=? "
            + "AND customer_id=("
            + "SELECT id FROM users WHERE username=?"
            + ") AND paid=FALSE",

            r.razorpay_order_id(),
            p.getName()
        );

        require(
            rows > 0,
            "Order not found or already paid"
        );
    }
}
