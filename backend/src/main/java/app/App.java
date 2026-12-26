package app;

import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class App {
  public static void main(String[] args) { SpringApplication.run(App.class, args); }

  @Bean CommandLineRunner admin(JdbcTemplate db, PasswordEncoder enc,
                                @Value("${app.admin-password}") String pw) {
    return a -> db.update("INSERT IGNORE INTO users(username,password,role) VALUES('admin',?,'ADMIN')", enc.encode(pw));
  }
}
