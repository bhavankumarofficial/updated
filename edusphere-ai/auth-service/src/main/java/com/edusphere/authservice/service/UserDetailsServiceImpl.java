package com.edusphere.authservice.service;

import com.edusphere.authservice.model.User;
import com.edusphere.authservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {
        try {
            User user = userRepository.findByEmail(email)
                .orElseThrow(() -> 
                    new UsernameNotFoundException(
                        "User not found: " + email));

            String authority = "ROLE_" + 
                (user.getRole() != null 
                    ? user.getRole() 
                    : "STUDENT");

            return org.springframework.security.core
                .userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword() != null 
                    ? user.getPassword() : "")
                .authorities(authority)
                .build();
        } catch (UsernameNotFoundException e) {
            throw e;
        } catch (Exception e) {
            System.err.println(
                "UserDetailsService error: " 
                    + e.getMessage());
            throw new UsernameNotFoundException(
                "Error loading user: " + e.getMessage());
        }
    }
}
