package com.cinebook.service;

import com.cinebook.dto.auth.*;
import com.cinebook.entity.Role;
import com.cinebook.entity.User;
import com.cinebook.entity.enums.RoleName;
import com.cinebook.exception.BadRequestException;
import com.cinebook.exception.ConflictException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.RoleRepository;
import com.cinebook.repository.UserRepository;
import com.cinebook.security.JwtTokenProvider;
import com.cinebook.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private AuthenticationManager authenticationManager;

    private PasswordEncoder passwordEncoder;
    private JwtTokenProvider jwtTokenProvider;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtTokenProvider = new JwtTokenProvider(
                "Y2luZWJvb2stdGVzdC1zZWNyZXQta2V5LTIwMjYtY2luZW1hLXBsYXRmb3JtLXNlY3VyZS0yNTYtYml0cw==",
                3600000L
        );
        authService = new AuthService(
                userRepository,
                roleRepository,
                passwordEncoder,
                authenticationManager,
                jwtTokenProvider,
                new CinebookMapper()
        );
    }

    @Test
    void register_success_hashesPasswordAndIssuesJwt() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Alex Mercer");
        req.setEmail("Alex@CineBook.com");
        req.setPhone("+91-9876543210");
        req.setPassword("Secret@123");

        Role userRole = new Role(RoleName.ROLE_USER);
        when(userRepository.existsByEmailIgnoreCase("alex@cinebook.com")).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_USER)).thenReturn(Optional.of(userRole));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });

        AuthResponse res = authService.register(req);

        assertNotNull(res.getToken());
        assertTrue(jwtTokenProvider.validateToken(res.getToken()));
        assertEquals("alex@cinebook.com", res.getEmail());
        assertTrue(res.getRoles().contains("ROLE_USER"));
        verify(userRepository).save(argThat(u -> !u.getPasswordHash().equals("Secret@123")));
    }

    @Test
    void register_duplicateEmail_throwsConflict() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Alex");
        req.setEmail("alex@cinebook.com");
        req.setPhone("+91-9876543210");
        req.setPassword("Secret@123");

        when(userRepository.existsByEmailIgnoreCase("alex@cinebook.com")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(req));
    }

    @Test
    void login_success_returnsToken() {
        User user = new User();
        user.setId(1L);
        user.setFullName("Alex");
        user.setEmail("alex@cinebook.com");
        user.setPhone("+91-9876543210");
        user.setPasswordHash(passwordEncoder.encode("User@123"));
        user.setRoles(Set.of(new Role(RoleName.ROLE_USER)));

        UserPrincipal principal = UserPrincipal.fromUser(user);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        LoginRequest req = new LoginRequest();
        req.setEmail("alex@cinebook.com");
        req.setPassword("User@123");

        AuthResponse res = authService.login(req);
        assertEquals("alex@cinebook.com", res.getEmail());
        assertTrue(jwtTokenProvider.validateToken(res.getToken()));
    }

    @Test
    void changePassword_wrongCurrentPassword_throwsBadRequest() {
        User user = new User();
        user.setId(1L);
        user.setPasswordHash(passwordEncoder.encode("Current@123"));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        ChangePasswordRequest req = new ChangePasswordRequest();
        req.setCurrentPassword("Wrong@123");
        req.setNewPassword("NewPass@123");

        assertThrows(BadRequestException.class, () -> authService.changePassword(1L, req));
    }
}
