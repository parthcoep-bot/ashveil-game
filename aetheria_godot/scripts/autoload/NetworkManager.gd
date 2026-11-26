extends Node
## Godot 4 High-Level Multiplayer (ENetMultiplayerPeer + UDP LAN Room Discovery + Unique Hero/Name Claiming).

signal roster_updated(roster: Dictionary)
signal join_accepted(room_code: String)
signal join_rejected(reason: String)
signal game_started()

const DEFAULT_PORT := 7777
const DISCOVERY_PORT := 7778
const MAX_PLAYERS := 6

enum Mode { SOLO, HOST, CLIENT }

var mode: Mode = Mode.SOLO
var room_code: String = ""
var ai_fellowship_enabled: bool = false

# peer_id (int) -> { "name": String, "hero_id": String, "is_ai": bool }
var roster: Dictionary = {}

var _udp_broadcast := PacketPeerUDP.new()
var _udp_listen := PacketPeerUDP.new()
var _broadcast_timer: float = 0.0
var discovered_lan_rooms: Dictionary = {} # room_code -> { "ip": String, "port": int, "host_name": String, "count": int }

func _ready() -> void:
	multiplayer.peer_connected.connect(_on_peer_connected)
	multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	multiplayer.connected_to_server.connect(_on_connected_to_server)
	multiplayer.connection_failed.connect(_on_connection_failed)
	multiplayer.server_disconnected.connect(_on_server_disconnected)
	_udp_listen.bind(DISCOVERY_PORT)

func _process(delta: float) -> void:
	if mode == Mode.HOST and multiplayer.is_server():
		_broadcast_timer -= delta
		if _broadcast_timer <= 0.0:
			_broadcast_timer = 1.5
			_broadcast_lan_presence()
	while _udp_listen.get_available_packet_count() > 0:
		var pkt := _udp_listen.get_packet().get_string_from_utf8()
		var sender_ip := _udp_listen.get_packet_ip()
		var parsed: Variant = JSON.parse_string(pkt)
		if typeof(parsed) == TYPE_DICTIONARY and parsed.has("room_code"):
			discovered_lan_rooms[parsed["room_code"]] = {
				"ip": sender_ip,
				"port": int(parsed.get("port", DEFAULT_PORT)),
				"host_name": str(parsed.get("host_name", "Host")),
				"count": int(parsed.get("count", 1))
			}

func _broadcast_lan_presence() -> void:
	_udp_broadcast.set_broadcast_enabled(true)
	_udp_broadcast.set_dest_address("255.255.255.255", DISCOVERY_PORT)
	var host_name := str(roster.get(1, {}).get("name", "Pilgrim"))
	var payload := JSON.stringify({
		"room_code": room_code,
		"port": DEFAULT_PORT,
		"host_name": host_name,
		"count": roster.size()
	})
	_udp_broadcast.put_packet(payload.to_utf8_buffer())

func start_solo(player_name: String, hero_id: String, with_ai: bool) -> void:
	disconnect_network()
	mode = Mode.SOLO
	ai_fellowship_enabled = with_ai
	roster = { 1: { "name": player_name, "hero_id": hero_id, "is_ai": false } }
	SaveManager.player_name = player_name
	SaveManager.selected_hero = hero_id
	SaveManager.save_game()
	game_started.emit()
	get_tree().change_scene_to_file("res://scenes/world/WorldRealm.tscn")

func host_room(player_name: String, hero_id: String, with_ai: bool = false) -> Error:
	disconnect_network()
	var peer := ENetMultiplayerPeer.new()
	var err := peer.create_server(DEFAULT_PORT, MAX_PLAYERS)
	if err != OK:
		return err
	multiplayer.multiplayer_peer = peer
	mode = Mode.HOST
	ai_fellowship_enabled = with_ai
	room_code = str(randi_range(1000, 9999))
	roster = { 1: { "name": player_name, "hero_id": hero_id, "is_ai": false } }
	SaveManager.player_name = player_name
	SaveManager.selected_hero = hero_id
	SaveManager.save_game()
	roster_updated.emit(roster)
	game_started.emit()
	get_tree().change_scene_to_file("res://scenes/world/WorldRealm.tscn")
	return OK

func join_room_by_ip(ip_or_code: String) -> Error:
	disconnect_network()
	var target_ip := ip_or_code.strip_edges()
	if discovered_lan_rooms.has(target_ip):
		target_ip = discovered_lan_rooms[target_ip]["ip"]
	if target_ip.is_empty():
		target_ip = "127.0.0.1"
	var peer := ENetMultiplayerPeer.new()
	var err := peer.create_client(target_ip, DEFAULT_PORT)
	if err != OK:
		return err
	multiplayer.multiplayer_peer = peer
	mode = Mode.CLIENT
	return OK

func disconnect_network() -> void:
	if multiplayer.multiplayer_peer:
		multiplayer.multiplayer_peer.close()
		multiplayer.multiplayer_peer = null
	roster.clear()
	mode = Mode.SOLO

func get_local_lan_ips() -> PackedStringArray:
	var out := PackedStringArray()
	for ip in IP.get_local_addresses():
		if ip.begins_with("192.168.") or ip.begins_with("10.") or ip.begins_with("172."):
			out.append(ip)
	if out.is_empty():
		out.append("127.0.0.1")
	return out

func _on_peer_connected(id: int) -> void:
	if multiplayer.is_server():
		_rpc_sync_roster.rpc_id(id, roster, room_code)

func _on_peer_disconnected(id: int) -> void:
	if multiplayer.is_server():
		roster.erase(id)
		_rpc_sync_roster.rpc(roster, room_code)
		roster_updated.emit(roster)

func _on_connected_to_server() -> void:
	pass

func _on_connection_failed() -> void:
	join_rejected.emit("Could not connect to Room Host. Check IP or firewall (UDP/7777).")
	disconnect_network()

func _on_server_disconnected() -> void:
	disconnect_network()
	get_tree().change_scene_to_file("res://scenes/ui/Lobby.tscn")

func request_claim_hero(player_name: String, hero_id: String) -> void:
	_rpc_request_claim.rpc_id(1, player_name.strip_edges(), hero_id)

@rpc("any_peer", "reliable")
func _rpc_request_claim(req_name: String, req_hero: String) -> void:
	if not multiplayer.is_server():
		return
	var sender := multiplayer.get_remote_sender_id()
	if req_name.is_empty():
		_rpc_claim_result.rpc_id(sender, false, "Enter a unique Pilgrim Name first.")
		return
	for pid in roster:
		if pid == sender:
			continue
		var entry: Dictionary = roster[pid]
		if str(entry["hero_id"]) == req_hero:
			_rpc_claim_result.rpc_id(sender, false, "Hero already claimed by %s." % entry["name"])
			return
		if str(entry["name"]).to_lower() == req_name.to_lower():
			_rpc_claim_result.rpc_id(sender, false, "Name '%s' is already in use." % req_name)
			return
	roster[sender] = { "name": req_name, "hero_id": req_hero, "is_ai": false }
	_rpc_sync_roster.rpc(roster, room_code)
	roster_updated.emit(roster)
	_rpc_claim_result.rpc_id(sender, true, room_code)

@rpc("authority", "reliable")
func _rpc_sync_roster(server_roster: Dictionary, code: String) -> void:
	roster = server_roster
	room_code = code
	roster_updated.emit(roster)

@rpc("authority", "reliable")
func _rpc_claim_result(accepted: bool, msg: String) -> void:
	if accepted:
		join_accepted.emit(msg)
		game_started.emit()
		get_tree().change_scene_to_file("res://scenes/world/WorldRealm.tscn")
	else:
		join_rejected.emit(msg)
