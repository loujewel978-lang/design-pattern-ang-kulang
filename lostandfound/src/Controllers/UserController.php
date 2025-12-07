<?php
namespace App\Controllers;
use App\Models\User;
use App\Utils\Response;
class UserController {
    public function index() {
        $pdo = \App\Database::get();
        $stmt = $pdo->query('SELECT id, name, email, user_type, status, first_name, last_name FROM users ORDER BY created_at DESC');
        $users = $stmt->fetchAll(\PDO::FETCH_ASSOC);
        Response::json($users);
    }
    
    public function show($id) {
        $user = User::findById($id);
        if (!$user) {
            Response::json(['error' => 'User not found'], 404);
        }
        Response::json($user);
    }
    
    public function update($id) {
        $user = User::findById($id);
        if (!$user) {
            Response::json(['error' => 'User not found'], 404);
        }
        
        $data = [];
        $updates = [];
        $params = [];
        
        if (!empty($_POST['name'])) {
            $data['name'] = $_POST['name'];
            $updates[] = 'name=?';
            $params[] = $_POST['name'];
        }
        
        if (!empty($_POST['email'])) {
            $data['email'] = $_POST['email'];
            $updates[] = 'email=?';
            $params[] = $_POST['email'];
        }
        
        if (!empty($_POST['user_type'])) {
            $data['user_type'] = $_POST['user_type'];
            $updates[] = 'user_type=?';
            $params[] = $_POST['user_type'];
        }
        
        if (!empty($_POST['status'])) {
            $data['status'] = $_POST['status'];
            $updates[] = 'status=?';
            $params[] = $_POST['status'];
        }
        
        if (empty($updates)) {
            Response::json(['error' => 'No fields to update'], 422);
        }
        
        $updates[] = 'updated_at=NOW()';
        $params[] = $id;
        
        $pdo = \App\Database::get();
        $sql = 'UPDATE users SET ' . implode(', ', $updates) . ' WHERE id=?';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        Response::json(['id' => $id, 'message' => 'User updated'], 200);
    }
    
    public function delete($id) {
        $user = User::findById($id);
        if (!$user) {
            Response::json(['error' => 'User not found'], 404);
        }
        
        $pdo = \App\Database::get();
        $pdo->prepare('DELETE FROM users WHERE id=?')->execute([$id]);
        Response::json(['message' => 'User deleted'], 200);
    }
}
