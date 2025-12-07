<?php
namespace App\Controllers;
use App\Models\Item;
use App\Models\ItemPhoto;
use App\Utils\Response;
class ItemController {
    public function index() {
        $filters = [
            'q' => $_GET['q'] ?? null,
            'faculty_id' => $_GET['faculty_id'] ?? null,
            'location' => $_GET['location'] ?? null,
            'category' => $_GET['category'] ?? null,
            'status' => $_GET['status'] ?? null,
            'reporter_id' => $_GET['reporter_id'] ?? null,
            'date_from' => $_GET['date_from'] ?? null,
            'date_to' => $_GET['date_to'] ?? null
        ];
        Response::json(Item::query($filters));
    }

    // Admin listing: return items including pending reports (admins need to review them)
    public function adminIndex() {
        $filters = [
            'q' => $_GET['q'] ?? null,
            'faculty_id' => $_GET['faculty_id'] ?? null,
            'location' => $_GET['location'] ?? null,
            'category' => $_GET['category'] ?? null,
            'status' => $_GET['status'] ?? null,
            'reporter_id' => $_GET['reporter_id'] ?? null,
            'date_from' => $_GET['date_from'] ?? null,
            'date_to' => $_GET['date_to'] ?? null,
            'include_pending' => true
        ];
        Response::json(Item::query($filters));
    }
    public function show($id) {
        $item = Item::find($id);
        if (!$item) Response::json(['error' => 'Not found'], 404);
        $photos = ItemPhoto::forItem($id);
        $item['photos'] = $photos;
        Response::json($item);
    }
    public function map() {
        $filters = [
            'faculty_id' => $_GET['faculty_id'] ?? null,
            'category' => $_GET['category'] ?? null,
            'status' => $_GET['status'] ?? null
        ];
        $items = Item::query($filters);
        $markers = array_map(function ($it) {
            return [
                'id' => $it['id'],
                'title' => $it['title'],
                'status' => $it['status'],
                'category' => $it['category'],
                'faculty_id' => $it['faculty_id'],
                // coordinates removed
            ];
        }, $items);
        Response::json($markers);
    }

    // Admin stats for dashboard
    public function stats() {
        $pdo = \App\Database::get();
        // Basic counts
        $totalUsers = $pdo->query('SELECT COUNT(*) AS c FROM users')->fetch(\PDO::FETCH_ASSOC)['c'] ?? 0;
        $totalItems = $pdo->query('SELECT COUNT(*) AS c FROM items')->fetch(\PDO::FETCH_ASSOC)['c'] ?? 0;
        $totalFound = $pdo->query("SELECT COUNT(*) AS c FROM items WHERE status='found'")->fetch(\PDO::FETCH_ASSOC)['c'] ?? 0;
        $pending = $pdo->query("SELECT COUNT(*) AS c FROM items WHERE status='pending'")->fetch(\PDO::FETCH_ASSOC)['c'] ?? 0;
        $approved = $pdo->query("SELECT COUNT(*) AS c FROM items WHERE status='verified'")->fetch(\PDO::FETCH_ASSOC)['c'] ?? 0;
        $declined = $pdo->query("SELECT COUNT(*) AS c FROM items WHERE status='declined'")->fetch(\PDO::FETCH_ASSOC)['c'] ?? 0;

        // Category breakdown (top 6)
        $catsStmt = $pdo->prepare('SELECT category, COUNT(*) AS count FROM items GROUP BY category ORDER BY count DESC LIMIT 6');
        $catsStmt->execute();
        $categories = $catsStmt->fetchAll(\PDO::FETCH_ASSOC);

        // Top faculties (buildings) by item count
        $facStmt = $pdo->prepare('SELECT f.name AS faculty, COUNT(i.id) AS count FROM items i LEFT JOIN faculties f ON f.id = i.faculty_id GROUP BY i.faculty_id ORDER BY count DESC LIMIT 6');
        $facStmt->execute();
        $faculties = $facStmt->fetchAll(\PDO::FETCH_ASSOC);

        \App\Utils\Response::json([
            'total_users' => intval($totalUsers),
            'total_items' => intval($totalItems),
            'total_found' => intval($totalFound),
            'pending_reports' => intval($pending),
            'approved_reports' => intval($approved),
            'declined_reports' => intval($declined),
            'categories' => $categories,
            'faculties' => $faculties
        ]);
    }
    public function store() {
        // Require only title and category from the client. Faculty and coordinates can be derived server-side
        $required = ['title', 'category'];
        foreach ($required as $f) { if (empty($_POST[$f])) Response::json(['error' => 'Invalid'], 422); }
        $data = [
            'title' => $_POST['title'],
            'description' => $_POST['description'] ?? '',
            'category' => $_POST['category'],
            'faculty_id' => isset($_POST['faculty_id']) && $_POST['faculty_id'] !== '' ? intval($_POST['faculty_id']) : null,
            'status' => 'pending',
            'last_seen_at' => $_POST['last_seen_at'] ?? null,
            'reporter_id' => !empty($_POST['reporter_id']) ? intval($_POST['reporter_id']) : null
        ];
        
        // Log for debugging
        error_log('Store item - reporter_id: ' . var_export($data['reporter_id'], true));
        error_log('Store item - data: ' . json_encode($data));

        // If faculty_id is missing, try to infer from 'location' field (building name)
        if (empty($data['faculty_id'])) {
            $location = $_POST['location'] ?? '';
            if ($location) {
                $fac = \App\Models\Faculty::findByKeyword($location);
                if ($fac) {
                    $data['faculty_id'] = intval($fac['id']);
                }
            }
        }

        // Final fallback: use first faculty
        if (empty($data['faculty_id'])) {
            $f0 = \App\Models\Faculty::first();
            if ($f0) {
                $data['faculty_id'] = intval($f0['id']);
            }
        }

        if (empty($data['faculty_id'])) {
            Response::json(['error' => 'Invalid'], 422);
        }
        $item_id = Item::create($data);
        if (!empty($_FILES['photos'])) {
            $uploadDir = __DIR__ . '/../../public/uploads';
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
            $added = 0;
            foreach ($_FILES['photos']['tmp_name'] as $i => $tmp) {
                if (!$tmp) continue;
                if ($added >= 5) break;
                $name = uniqid() . '_' . preg_replace('/[^a-zA-Z0-9\.\-_]/', '', $_FILES['photos']['name'][$i]);
                $dest = $uploadDir . '/' . $name;
                $type = $_FILES['photos']['type'][$i];
                $size = $_FILES['photos']['size'][$i];
                $isPngOrJpg = ($type === 'image/png' || $type === 'image/jpeg');
                if (!$isPngOrJpg) continue;
                if ($size > 10 * 1024 * 1024) continue;
                move_uploaded_file($tmp, $dest);
                $url = 'uploads/' . $name;
                ItemPhoto::add($item_id, $url);
                $added++;
            }
        }
        Response::json(['id' => $item_id, 'status' => 'pending'], 201);
    }

    public function update($id) {
        $item = Item::find($id);
        if (!$item) Response::json(['error' => 'Not found'], 404);
        
        $pdo = \App\Database::get();
        
        // Check if this is an admin updating status/instructions
        $status = $_POST['status'] ?? null;
        $instructions = $_POST['instructions'] ?? null;
        $claimStatus = $_POST['claim_status'] ?? null;
        
        if ($status !== null || $instructions !== null || $claimStatus !== null) {
            // Admin update - status, instructions, or claim_status
            $updates = [];
            $params = [];
            
            if ($status !== null) {
                $updates[] = 'status=?';
                $params[] = $status;
            }
            
            if ($instructions !== null) {
                $updates[] = 'instructions=?';
                $params[] = $instructions;
            }
            
            if ($claimStatus !== null) {
                // Use claimed_at timestamp to mark claimed/unclaimed so we don't rely on a separate column
                if ($claimStatus === 'claimed') {
                    $updates[] = 'claimed_at=NOW()';
                } else {
                    $updates[] = 'claimed_at=NULL';
                }
            }
            
            if (!empty($updates)) {
                $updates[] = 'updated_at=NOW()';
                $params[] = $id;
                $sql = 'UPDATE items SET ' . implode(', ', $updates) . ' WHERE id=?';
                $stmt = $pdo->prepare($sql);
                $stmt->execute($params);
                Response::json(['id' => $id, 'message' => 'Updated'], 200);
            }
        }
        
        // User (reporter) update - original logic
        $requestReporter = $_POST['reporter_id'] ?? null;
        if (!$requestReporter || $item['reporter_id'] != $requestReporter) {
            Response::json(['error' => 'Not allowed'], 403);
        }
        
        // Update allowed fields
        $data = [
            'title' => $_POST['title'] ?? $item['title'],
            'description' => $_POST['description'] ?? $item['description'],
            'category' => $_POST['category'] ?? $item['category'],
            'location_details' => $_POST['location_details'] ?? $item['location_details'] ?? null,
            'last_seen_at' => $_POST['last_seen_at'] ?? $item['last_seen_at']
        ];
        
        // Infer faculty_id if location provided
        if (!empty($_POST['location'])) {
            $fac = \App\Models\Faculty::findByKeyword($_POST['location']);
            if ($fac) {
                $data['faculty_id'] = intval($fac['id']);
            }
        } else {
            $data['faculty_id'] = $item['faculty_id'];
        }
        
        // Update the item
        $stmt = $pdo->prepare('UPDATE items SET title=?, description=?, category=?, faculty_id=?, location_details=?, last_seen_at=?, updated_at=NOW() WHERE id=?');
        $stmt->execute([
            $data['title'], $data['description'], $data['category'], $data['faculty_id'], $data['location_details'], $data['last_seen_at'], $id
        ]);
        
        Response::json(['id' => $id, 'message' => 'Updated'], 200);
    }
}
