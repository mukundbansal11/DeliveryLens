package com.deliverylens.identity_access_service.serviceimpl;

import com.deliverylens.identity_access_service.dto.LoginRequestDto;
import com.deliverylens.identity_access_service.dto.LoginResponseDto;
import com.deliverylens.identity_access_service.dto.RegisterRequestDto;
import com.deliverylens.identity_access_service.dto.UserResponseDto;
import com.deliverylens.identity_access_service.entity.Role;
import com.deliverylens.identity_access_service.entity.User;
import com.deliverylens.identity_access_service.exception.EmailAlreadyExistsException;
import com.deliverylens.identity_access_service.exception.InvalidCredentialsException;
import com.deliverylens.identity_access_service.mapper.UserMapper;
import com.deliverylens.identity_access_service.repository.UserRepository;
import com.deliverylens.identity_access_service.security.JwtService;
import com.deliverylens.identity_access_service.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder,JwtService jwtService){
        this.userRepository=userRepository;
        this.passwordEncoder=passwordEncoder;
        this.jwtService=jwtService;
    }

    @Override
    public UserResponseDto registerUser(RegisterRequestDto requestDto){

        if(userRepository.existsByEmail(requestDto.getEmail())){
            throw new EmailAlreadyExistsException("User already exists with this email");
        }

        User user = UserMapper.toEntity(requestDto);

        user.setPassword(passwordEncoder.encode(requestDto.getPassword()));

        if (requestDto.getRole() != null) {
            user.setRole(requestDto.getRole());
        } else {
            user.setRole(Role.TEAM_MEMBER); // Fallback only if null
        }

        User savedUser = userRepository.save(user);

        return UserMapper.toResponseDto(savedUser);
    }

    @Override
    public LoginResponseDto loginUser(LoginRequestDto loginRequestDto){
        User user = userRepository.findByEmail(loginRequestDto.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password")
                );

        boolean passwordMatches = passwordEncoder.matches(loginRequestDto.getPassword(),user.getPassword());

        if(!passwordMatches){
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtService.generateToken(user);

        return LoginResponseDto.builder()
                .token(token)
                .tokenType("Bearer")
                .user(UserMapper.toResponseDto(user))
                .build();
    }

    @Override
    public List<UserResponseDto> getAllUsers() {

        return userRepository
                .findAll()
                .stream()
                .map(user -> UserResponseDto
                        .builder()
                        .id(user.getId())
                        .firstName(user.getFirstName())
                        .lastName(user.getLastName())
                        .email(user.getEmail())
                        .role(user.getRole())
                        .createdAt(user.getCreatedAt())
                        .build()
                )
                .toList();
    }
}
