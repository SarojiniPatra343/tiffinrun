
package app;

import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class Security {

    @Bean
    PasswordEncoder encoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService users(JdbcTemplate db) {
        return name -> db.query(
            "SELECT * FROM users WHERE username=?",
            (r, i) -> User.withUsername(r.getString("username"))
                .password(r.getString("password"))
                .roles(r.getString("role"))
                .build(),
            name
        ).stream().findFirst()
         .orElseThrow(() ->
             new UsernameNotFoundException("Unknown user"));
    }

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http
            // Enable CORS using CorsConfig.java
            .cors(Customizer.withDefaults())

            .csrf(c -> c.disable())

            .sessionManagement(s ->
                s.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(a -> a
                .requestMatchers(
                    "/api/register",
                    "/api/menu",
                    "/error"
                ).permitAll()

                .requestMatchers("/api/admin/**")
                .hasRole("ADMIN")

                .requestMatchers("/api/delivery/**")
                .hasRole("DELIVERY")

                .requestMatchers("/api/customer/**")
                .hasRole("CUSTOMER")

                .anyRequest().authenticated()
            )

            .httpBasic(b ->
                b.authenticationEntryPoint(
                    (req, res, e) -> res.sendError(401)
                )
            )

            .build();
    }
}
