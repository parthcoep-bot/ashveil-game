extends Control
## Gothic Lobby supporting Solo + AI Fellowship, Create Room (Host Plays), and Join Room with Unique Hero/Name Claiming.

@onready var name_input: LineEdit = $Center/Panel/VBox/NameRow/NameInput
@onready var ip_input: LineEdit = $Center/Panel/VBox/JoinRow/IpInput
@onready var hero_grid: GridContainer = $Center/Panel/VBox/HeroGrid
@onready var status_lbl: Label = $Center/Panel/VBox/StatusLabel
@onready var lan_lbl: Label = $Center/Panel/VBox/LanInfoLabel
@onready var ai_toggle: CheckBox = $Center/Panel/VBox/OptionsRow/AiCheck
@onready var join_claim_btn: Button = $Center/Panel/VBox/JoinRow/ClaimJoinBtn

var selected_hero: String = "kaelen"
var _connected_for_pick: bool = false

func _ready() -> void:
	selected_hero = SaveManager.selected_hero
	name_input.text = SaveManager.player_name
	lan_lbl.text = "Your Local LAN IP(s): " + ", ".join(NetworkManager.get_local_lan_ips()) + "  |  Port: 7777"
	NetworkManager.roster_updated.connect(_on_roster_updated)
	NetworkManager.join_rejected.connect(func(msg): status_lbl.text = msg)
	_rebuild_hero_cards()

func _rebuild_hero_cards() -> void:
	for c in hero_grid.get_children():
		c.queue_free()
	var claimed_by := {}
	for pid in NetworkManager.roster:
		var entry: Dictionary = NetworkManager.roster[pid]
		claimed_by[str(entry["hero_id"])] = str(entry["name"])

	for hid in GameData.hero_order:
		var h := GameData.get_hero(hid)
		var btn := Button.new()
		btn.custom_minimum_size = Vector2(220, 74)
		var owner_name: String = claimed_by.get(hid, "")
		if not owner_name.is_empty():
			btn.text = "%s\nCLAIMED BY %s" % [h["name"], owner_name.to_upper()]
			btn.disabled = true
		else:
			var mark := "★ " if selected_hero == hid else ""
			btn.text = "%s%s\n%s (%s)" % [mark, h["name"], h["title"], str(h["element"]).to_upper()]
			btn.pressed.connect(func():
				selected_hero = hid
				_rebuild_hero_cards()
			)
		hero_grid.add_child(btn)

func _on_roster_updated(_roster: Dictionary) -> void:
	_connected_for_pick = true
	join_claim_btn.text = "Lock Unique Hero & Enter"
	status_lbl.text = "Connected to Room %s! Pick an unclaimed hero & unique name." % NetworkManager.room_code
	_rebuild_hero_cards()

func _on_solo_pressed() -> void:
	var pname := name_input.text.strip_edges()
	if pname.is_empty():
		pname = GameData.get_hero(selected_hero)["name"]
	NetworkManager.start_solo(pname, selected_hero, ai_toggle.button_pressed)

func _on_host_pressed() -> void:
	var pname := name_input.text.strip_edges()
	if pname.is_empty():
		status_lbl.text = "Enter your Pilgrim Name before creating a Room."
		return
	var err := NetworkManager.host_room(pname, selected_hero, ai_toggle.button_pressed)
	if err != OK:
		status_lbl.text = "Failed to host server (Error %d). Port 7777 may be busy." % err

func _on_join_pressed() -> void:
	if not _connected_for_pick:
		var ip := ip_input.text.strip_edges()
		status_lbl.text = "Connecting to %s..." % (ip if not ip.is_empty() else "127.0.0.1")
		var err := NetworkManager.join_room_by_ip(ip)
		if err != OK:
			status_lbl.text = "Connection error %d." % err
	else:
		NetworkManager.request_claim_hero(name_input.text.strip_edges(), selected_hero)
