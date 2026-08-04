
package com.example.smartlearning.service;

import com.example.smartlearning.dto.request.LoginRequest;
import com.example.smartlearning.dto.request.RegisterRequest;
import com.example.smartlearning.dto.response.LoginResponse;
import com.example.smartlearning.entity.User;

public interface UserService {
    LoginResponse login(LoginRequest request);
    User register(RegisterRequest request);
    User findById(Long id);
    User findByUsername(String username);
    java.util.List<User> getStudentsByTeacher(Long teacherId);
    java.util.List<User> getAllUsers();
    java.util.List<User> searchUsers(String keyword);
    User updateUser(Long id, User user);
    void deleteUser(Long id);
    User changePassword(Long id, String newPassword);
}

