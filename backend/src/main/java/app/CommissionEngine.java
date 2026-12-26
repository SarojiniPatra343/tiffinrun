package app;

import java.math.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommissionEngine {
  private final JdbcTemplate db;
  @Value("${commission.base}") BigDecimal base;
  @Value("${commission.free-km}") BigDecimal freeKm;
  @Value("${commission.per-km}") BigDecimal perKm;
  @Value("${commission.order-percent}") BigDecimal percent;

  CommissionEngine(JdbcTemplate db) { this.db = db; }

  BigDecimal calculate(BigDecimal km, BigDecimal total) {
    BigDecimal distance = km.subtract(freeKm).max(BigDecimal.ZERO).multiply(perKm);
    BigDecimal share = total.multiply(percent).movePointLeft(2);
    return base.add(distance).add(share).setScale(2, RoundingMode.HALF_UP);
  }

  /** Marks the order delivered and pays commission once, in one transaction. */
  @Transactional
  public void deliver(long orderId, String rider) {
    int changed = db.update("UPDATE orders SET status='DELIVERED' WHERE id=? AND status='ASSIGNED' "
        + "AND rider_id=(SELECT id FROM users WHERE username=?)", orderId, rider);
    if (changed == 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "Order is not assigned to you");
    var o = db.queryForMap("SELECT rider_id,distance_km,total FROM orders WHERE id=?", orderId);
    db.update("INSERT INTO commissions(order_id,rider_id,amount) VALUES(?,?,?)", orderId, o.get("rider_id"),
        calculate((BigDecimal) o.get("distance_km"), (BigDecimal) o.get("total")));
  }
}
