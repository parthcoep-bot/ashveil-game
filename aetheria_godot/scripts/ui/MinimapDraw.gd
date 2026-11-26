extends Control
class_name MinimapDraw
## Live Gothic Minimap rendering walls, breakable masonry, locked gates, roads, Boss Sanctum, and players.

func _process(_delta: float) -> void:
	queue_redraw()

func _draw() -> void:
	var world := get_tree().current_scene as WorldRealm
	if world == null:
		return
	var sx: float = size.x / WorldRealm.REALM_W
	var sy: float = size.y / WorldRealm.REALM_H
	draw_rect(Rect2(Vector2.ZERO, size), Color("#0b0807"))
	# Boss Sanctum Zone
	draw_rect(Rect2(5170.0 * sx, 140.0 * sy, 1890.0 * sx, 1520.0 * sy), Color(0.81, 0.16, 0.16, 0.10))
	# Roads
	for rd in world.roads:
		var pts: PackedVector2Array = rd["pts"]
		var scaled := PackedVector2Array()
		for pt in pts:
			scaled.append(Vector2(pt.x * sx, pt.y * sy))
		draw_polyline(scaled, Color("#5c5042"), 2.5)
	# Walls
	for w in world.walls_data:
		if w["breakable"] and w["hp"] <= 0:
			continue
		var r: Rect2 = w["rect"]
		var col := Color("#ea580c") if w["breakable"] else Color("#6b5f52")
		draw_rect(Rect2(r.position.x * sx, r.position.y * sy, maxf(1.5, r.size.x * sx), maxf(1.5, r.size.y * sy)), col)
	# Locked Gates
	for g in world.gates_data:
		if g["open"]:
			continue
		var gr: Rect2 = g["rect"]
		draw_rect(Rect2(gr.position.x * sx, gr.position.y * sy, maxf(2.0, gr.size.x * sx), maxf(2.0, gr.size.y * sy)), Color("#cfa95e"))
	# Boss & Enemies
	for e in get_tree().get_nodes_in_group("enemies"):
		if e.dead:
			continue
		var is_boss := e is BossWarden
		draw_circle(Vector2(e.global_position.x * sx, e.global_position.y * sy), 3.5 if is_boss else 2.0, Color("#cf2a2a"))
	# Players
	for p in get_tree().get_nodes_in_group("players"):
		if p.dead:
			continue
		var col := Color("#4ade80") if p.is_local_player() else Color("#38bdf8")
		draw_circle(Vector2(p.global_position.x * sx, p.global_position.y * sy), 3.2, col)
