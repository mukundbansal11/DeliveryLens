package com.deliverylens.identity_access_service.mapper;

import com.deliverylens.identity_access_service.dto.RegisterRequestDto;
import com.deliverylens.identity_access_service.dto.UserResponseDto;
import com.deliverylens.identity_access_service.entity.User;

public class UserMapper {

    public static User toEntity(RegisterRequestDto requestDto){

        return User.builder()
                .firstName(requestDto.getFirstName())
                .lastName(requestDto.getLastName())
                .email(requestDto.getEmail())
                .role(requestDto.getRole()) // 👈 Ye line miss ho gayi thi!
                .build();
    }

    public static UserResponseDto toResponseDto(User user){

        return UserResponseDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }
}