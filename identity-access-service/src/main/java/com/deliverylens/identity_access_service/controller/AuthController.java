package com.deliverylens.identity_access_service.controller;

import com.deliverylens.identity_access_service.dto.LoginRequestDto;
import com.deliverylens.identity_access_service.dto.LoginResponseDto;
import com.deliverylens.identity_access_service.dto.RegisterRequestDto;
import com.deliverylens.identity_access_service.dto.UserResponseDto;
import com.deliverylens.identity_access_service.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(
            UserService userService
    ) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponseDto> registerUser(
            @Valid
            @RequestBody
            RegisterRequestDto requestDto
    ) {

        UserResponseDto responseDto =
                userService.registerUser(requestDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDto> loginUser(
            @Valid
            @RequestBody
            LoginRequestDto loginRequestDto
    ) {

        LoginResponseDto responseDto =
                userService.loginUser(loginRequestDto);

        return ResponseEntity.ok(responseDto);
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponseDto>>
    getAllUsers() {

        return ResponseEntity.ok(
                userService.getAllUsers()
        );
    }

    @GetMapping("/profile")
    public ResponseEntity<String> getProfile() {

        return ResponseEntity.ok(
                "You are authenticated successfully"
        );
    }
}