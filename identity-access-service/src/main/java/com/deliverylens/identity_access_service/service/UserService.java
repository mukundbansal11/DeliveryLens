package com.deliverylens.identity_access_service.service;

import com.deliverylens.identity_access_service.dto.LoginRequestDto;
import com.deliverylens.identity_access_service.dto.LoginResponseDto;
import com.deliverylens.identity_access_service.dto.RegisterRequestDto;
import com.deliverylens.identity_access_service.dto.UserResponseDto;

import java.util.List;

public interface UserService {

    UserResponseDto registerUser(
            RegisterRequestDto requestDto
    );

    LoginResponseDto loginUser(
            LoginRequestDto loginRequestDto
    );

    List<UserResponseDto> getAllUsers();
}