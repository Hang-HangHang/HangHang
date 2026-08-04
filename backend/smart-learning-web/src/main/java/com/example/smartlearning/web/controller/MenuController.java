package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.Menu;
import com.example.smartlearning.system.repository.MenuRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuRepository menuRepository;

    public MenuController(MenuRepository menuRepository) {
        this.menuRepository = menuRepository;
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<Menu>>> list() {
        List<Menu> menus = menuRepository.findByDeleted(false);
        return ResponseEntity.ok(ApiResponse.success(menus));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Menu>> getById(@PathVariable Long id) {
        return menuRepository.findById(id)
                .filter(m -> !m.getDeleted())
                .map(m -> ResponseEntity.ok(ApiResponse.success(m)))
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "菜单不存在")));
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Menu>> create(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        
        if (name == null || name.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "菜单名称不能为空"));
        }

        Menu menu = new Menu();
        menu.setName(name);
        menu.setPath((String) request.get("path"));
        menu.setIcon((String) request.get("icon"));
        menu.setSortOrder(request.containsKey("sortOrder") ? (Integer) request.get("sortOrder") : 0);
        menu.setStatus(request.containsKey("status") ? (Integer) request.get("status") : 1);
        menu.setTenantId("0");

        if (request.containsKey("parentId")) {
            menu.setParentId(((Number) request.get("parentId")).longValue());
        }

        if (request.containsKey("roles")) {
            List<String> roles = (List<String>) request.get("roles");
            menu.setRoles(String.join(",", roles));
        }

        Menu saved = menuRepository.save(menu);
        return ResponseEntity.ok(ApiResponse.success("创建成功", saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Menu>> update(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        return menuRepository.findById(id)
                .filter(m -> !m.getDeleted())
                .map(existing -> {
                    if (request.containsKey("name")) {
                        existing.setName((String) request.get("name"));
                    }
                    if (request.containsKey("path")) {
                        existing.setPath((String) request.get("path"));
                    }
                    if (request.containsKey("icon")) {
                        existing.setIcon((String) request.get("icon"));
                    }
                    if (request.containsKey("sortOrder")) {
                        existing.setSortOrder((Integer) request.get("sortOrder"));
                    }
                    if (request.containsKey("status")) {
                        existing.setStatus((Integer) request.get("status"));
                    }
                    if (request.containsKey("parentId")) {
                        existing.setParentId(((Number) request.get("parentId")).longValue());
                    }
                    if (request.containsKey("roles")) {
                        List<String> roles = (List<String>) request.get("roles");
                        existing.setRoles(String.join(",", roles));
                    }
                    Menu updated = menuRepository.save(existing);
                    return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "菜单不存在")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        return menuRepository.findById(id)
                .filter(m -> !m.getDeleted())
                .map(existing -> {
                    existing.setDeleted(true);
                    menuRepository.save(existing);
                    return ResponseEntity.ok(ApiResponse.success(null));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "菜单不存在")));
    }

    @GetMapping("/tree")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTree() {
        List<Menu> menus = menuRepository.findByDeleted(false).stream()
                .filter(m -> m.getStatus() == 1)
                .collect(Collectors.toList());
        List<Map<String, Object>> tree = buildTree(menus, null);
        return ResponseEntity.ok(ApiResponse.success(tree));
    }

    @GetMapping("/tree/{role}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTreeByRole(@PathVariable String role) {
        List<Menu> menus = menuRepository.findByDeleted(false).stream()
                .filter(m -> m.getStatus() == 1)
                .filter(m -> {
                    if (m.getRoles() == null || m.getRoles().isEmpty()) {
                        return true;
                    }
                    return m.getRoles().contains(role);
                })
                .collect(Collectors.toList());
        List<Map<String, Object>> tree = buildTree(menus, null);
        return ResponseEntity.ok(ApiResponse.success(tree));
    }

    private List<Map<String, Object>> buildTree(List<Menu> allMenus, Long parentId) {
        return allMenus.stream()
                .filter(m -> parentId == null ? m.getParentId() == null : 
                        (m.getParentId() != null && m.getParentId().equals(parentId)))
                .sorted((a, b) -> Integer.compare(a.getSortOrder(), b.getSortOrder()))
                .map(m -> {
                    Map<String, Object> node = new HashMap<>();
                    node.put("id", m.getId());
                    node.put("name", m.getName());
                    node.put("path", m.getPath());
                    node.put("icon", m.getIcon());
                    node.put("children", buildTree(allMenus, m.getId()));
                    return node;
                })
                .collect(Collectors.toList());
    }

    @PostMapping("/{id}/permission")
    public ResponseEntity<ApiResponse<Menu>> updatePermission(@PathVariable Long id, @RequestBody Map<String, List<String>> request) {
        return menuRepository.findById(id)
                .filter(m -> !m.getDeleted())
                .map(existing -> {
                    List<String> roles = request.get("roles");
                    if (roles != null) {
                        existing.setRoles(String.join(",", roles));
                    }
                    Menu updated = menuRepository.save(existing);
                    return ResponseEntity.ok(ApiResponse.success("权限配置成功", updated));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "菜单不存在")));
    }
}