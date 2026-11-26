extends Area2D
class_name ProjectileEntity
## Wall-colliding Area2D projectile for heroes and bosses.

var velocity: Vector2 = Vector2.ZERO
var damage: float = 20.0
var element: String = "astral"
var life: float = 1.2
var from_enemy: bool = false
var owner_node: Node = null
var _world_ref: Node = null

func _ready() -> void:
	z_index = 3
	collision_layer = 0
	collision_mask = 1 | 2 | 4
	var shape := CollisionShape2D.new()
	var circle := CircleShape2D.new()
	circle.radius = 7.0
	shape.shape = circle
	add_child(shape)
	body_entered.connect(_on_body_entered)

func _physics_process(delta: float) -> void:
	position += velocity * delta
	life -= delta
	if life <= 0.0:
		queue_free()
	queue_redraw()

func _on_body_entered(body: Node) -> void:
	if body == owner_node:
		return
	if body is StaticBody2D:
		if not from_enemy and _world_ref and _world_ref.has_method("damage_breakable_walls_near"):
			_world_ref.damage_breakable_walls_near(global_position, 28.0)
		VoiceManager.play_sfx("parry")
		queue_free()
		return
	if from_enemy and body is PlayerEntity and not body.dead and not body.downed:
		body.take_damage(damage, owner_node, "amber_parryable")
		queue_free()
	elif not from_enemy and (body is EnemyBase or body is BossWarden) and not body.dead:
		body.take_damage(damage, owner_node, element, 18.0)
		queue_free()

func _draw() -> void:
	var col: Color = Color("#cf2a2a") if from_enemy else GameData.ELEMENT_COLORS.get(element, Color("#38bdf8"))
	draw_circle(Vector2.ZERO, 7.0, col)
	draw_circle(Vector2.ZERO, 3.5, Color("#fff3cf"))
