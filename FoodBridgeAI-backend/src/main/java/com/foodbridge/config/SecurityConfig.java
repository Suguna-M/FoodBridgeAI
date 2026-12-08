package com.foodbridge.config;

import com.foodbridge.security.JwtAuthenticationFilter;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        // Allow browser preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Authentication endpoints are public
                        .requestMatchers("/api/auth/**").permitAll()

                        // Food endpoints
                        .requestMatchers(HttpMethod.POST, "/api/food/donate")
                        .hasRole("DONOR")

                        .requestMatchers(HttpMethod.GET, "/api/food/all")
                        .hasAnyRole("DONOR", "NGO")

                        .requestMatchers(HttpMethod.GET, "/api/food/my-donations")
                        .hasRole("DONOR")

                        // Request endpoints
                        .requestMatchers(HttpMethod.POST, "/api/request/create")
                        .hasRole("NGO")

                        .requestMatchers(HttpMethod.GET, "/api/request/my-requests")
                        .hasRole("NGO")

                        .requestMatchers(HttpMethod.GET, "/api/request/received")
                        .hasRole("DONOR")

                        .requestMatchers(HttpMethod.PUT, "/api/request/approve/**")
                        .hasRole("DONOR")

                        .requestMatchers(HttpMethod.PUT, "/api/request/reject/**")
                        .hasRole("DONOR")

                        .requestMatchers(HttpMethod.GET, "/api/request/pending")
                        .hasRole("ADMIN")

                        // AI analysis requires an authenticated donor or NGO
                        .requestMatchers("/api/ai/**")
                        .hasAnyRole("DONOR", "NGO")

                        // User management is ADMIN-only
                        .requestMatchers("/api/users/**")
                        .hasRole("ADMIN")

                        // Everything else requires authentication
                        .anyRequest().authenticated()
                )
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}