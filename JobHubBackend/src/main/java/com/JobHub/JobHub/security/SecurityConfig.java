// package com.JobHub.JobHub.security;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.context.annotation.*;
// import org.springframework.security.authentication.AuthenticationManager;
// import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
// import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
// import org.springframework.security.config.annotation.web.builders.HttpSecurity;
// import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
// import org.springframework.security.config.http.SessionCreationPolicy;
// import org.springframework.security.web.SecurityFilterChain;
// import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
// import org.springframework.web.cors.CorsConfiguration;
// import org.springframework.web.cors.CorsConfigurationSource;
// import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

// import java.util.Arrays;

// @Configuration
// @EnableWebSecurity
// @EnableMethodSecurity
// public class SecurityConfig {

//     @Autowired
//     private JwtFilter jwtFilter;

//     @Bean
//     public SecurityFilterChain securityFilterChain(HttpSecurity http)
//             throws Exception {

//         http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
//                 .csrf(csrf -> csrf.disable())
//                 .authorizeHttpRequests(auth -> auth
//                         // Public endpoints
//                         .requestMatchers("/api/auth/**").permitAll()
//                         .requestMatchers("/api/public/**").permitAll()
//                         .requestMatchers("/error").permitAll()
                        
//                         // Job endpoints - accessible by both roles
//                         .requestMatchers("/api/jobs").hasAnyRole("USER", "RECRUITER")
//                         .requestMatchers("/api/jobs/**").hasAnyRole("USER", "RECRUITER")
//                         .requestMatchers("/api/jobs/recruiter").hasRole("RECRUITER")
                        
//                         // Application endpoints
//                         .requestMatchers("/api/applications/my").hasRole("USER")
//                         .requestMatchers("/api/applications/apply/**").hasRole("USER")
//                         .requestMatchers("/api/applications/withdraw/**").hasRole("USER")
//                         .requestMatchers("/api/applications/job/**").hasRole("RECRUITER")
//                         .requestMatchers("/api/applications/**").hasAnyRole("USER", "RECRUITER")
                        
//                         // Profile endpoints
//                         .requestMatchers("/api/profile/**").hasRole("USER")
//                         .requestMatchers("/api/profile/upload").hasRole("USER")
                        
//                         // Any other request needs authentication
//                         .anyRequest().authenticated()
//                 )
//                 .sessionManagement(session ->
//                         session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
//                 .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

//         return http.build();
//     }

//     @Bean
//     public CorsConfigurationSource corsConfigurationSource() {
//         CorsConfiguration configuration = new CorsConfiguration();
//         configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
//         configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
//         configuration.setAllowedHeaders(Arrays.asList("*"));
//         configuration.setAllowCredentials(true);
//         configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));
        
//         UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
//         source.registerCorsConfiguration("/**", configuration);
//         return source;
//     }

//     @Bean
//     public AuthenticationManager authenticationManager(
//             AuthenticationConfiguration config)
//             throws Exception {

//         return config.getAuthenticationManager();
//     }
// }

package com.JobHub.JobHub.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/public/**").permitAll()
                        .requestMatchers("/error").permitAll()
                        
                        // IMPORTANT: Allow access to uploaded files
                        .requestMatchers("/uploads/**").permitAll()
                        
                        // Job endpoints
                        .requestMatchers("/api/jobs").hasAnyRole("USER", "RECRUITER")
                        .requestMatchers("/api/jobs/**").hasAnyRole("USER", "RECRUITER")
                        .requestMatchers("/api/jobs/recruiter").hasRole("RECRUITER")
                        
                        // Application endpoints
                        .requestMatchers("/api/applications/my").hasRole("USER")
                        .requestMatchers("/api/applications/apply/**").hasRole("USER")
                        .requestMatchers("/api/applications/withdraw/**").hasRole("USER")
                        .requestMatchers("/api/applications/job/**").hasRole("RECRUITER")
                        .requestMatchers("/api/applications/**").hasAnyRole("USER", "RECRUITER")
                        
                        // Profile endpoints
                        .requestMatchers("/api/profile/**").hasRole("USER")
                        .requestMatchers("/api/profile/upload").hasRole("USER")
                        
                        // Any other request needs authentication
                        .anyRequest().authenticated()
                )
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000","https://getjobhub.onrender.com"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config)
            throws Exception {

        return config.getAuthenticationManager();
    }
}