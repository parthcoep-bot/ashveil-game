/**
 * AETHERIA: SHATTERED SPIRE - SEAMLESS MAP & BACKDROP LOADER
 * Orchestrates multi-plate tile parsing, dynamic environment layering, and parallax.
 */

class AetheriaSeamlessMapLoader {
    constructor() {
        this.platesLoaded = { plateA: false, plateB: false, plateC: false };
        this.tileLibrary = {};
        
        // Multi-image source array matching the 3 expansion plates
        this.images = {
            plateA: new Image(),
            plateB: new Image(),
            plateC: new Image()
        };

        this.images.plateA.src = 'assets/sheets/map_plate_a.png'; // Hand-drawn Plate A (boundaries, caves, gates)
        this.images.plateB.src = 'assets/sheets/map_plate_b.png'; // To-be-loaded Plate B (wastelands, citadels)
        this.images.plateC.src = 'assets/sheets/map_plate_c.png'; // To-be-loaded Plate C (catacombs, cores)

        this.images.plateA.onload = () => { this.platesLoaded.plateA = true; this.registerPlateATiles(); checkAllLoaded(); };
        
        const checkAllLoaded = () => {
            if (this.platesLoaded.plateA) {
                console.log("✦ Aetheria map plates parsed, textured & ready.");
            }
        };
    }

    registerPlateATiles() {
        // Source coordinates mapped from GOTHIC BOUNDARIES & WALLS (REALS 1-3) on image_24.png
        this.addTile('brick_brown', 'plateA', 24, 60, 64, 64);
        this.addTile('brick_gray_decay', 'plateA', 88, 60, 64, 64);
        this.addTile('mossy_stone_wall', 'plateA', 160, 60, 64, 64);
        this.addTile('cracked_obsidian_wall', 'plateA', 228, 60, 64, 64);
        this.addTile('rubble_boundary_l', 'plateA', 296, 60, 128, 64);
        this.addTile('rubble_boundary_r', 'plateA', 440, 60, 64, 64);
        this.addTile('arch_window_medium', 'plateA', 655, 60, 48, 64);
        this.addTile('bg_dark_cathedral', 'plateA', 710, 60, 124, 64);
        this.addTile('bg_forest_canopy', 'plateA', 710, 200, 124, 64);

        // DUNGEONS, CAVES & LEDGES
        this.addTile('dirt_sub_flat', 'plateA', 24, 410, 64, 64);
        this.addTile('cave_obsidian_jagged', 'plateA', 160, 410, 64, 64);
        this.addTile('cavern_overgrowth_l', 'plateA', 296, 410, 64, 64);
        this.addTile('cavern_overgrowth_r', 'plateA', 360, 410, 64, 64);
        this.addTile('mossy_staircase', 'plateA', 580, 410, 64, 64);
        this.addTile('hanging_ivy_spores', 'plateA', 438, 410, 64, 64);
        this.addTile('dungeon_cap_l', 'plateA', 650, 410, 64, 64);
        this.addTile('dungeon_cap_mid', 'plateA', 714, 410, 64, 64);
        this.addTile('dungeon_cap_r', 'plateA', 778, 410, 64, 64);

        // BARRIERS, GATES & DECOR
        this.addTile('wrought_iron_gate', 'plateA', 24, 760, 128, 110);
        this.addTile('portcullis_iron_bars', 'plateA', 226, 760, 64, 64);
        this.addTile('secret_crumbling_wall', 'plateA', 302, 760, 200, 110);
        this.addTile('climbable_ladder_wood', 'plateA', 516, 760, 48, 110);
        this.addTile('scaffolding_wood_braced', 'plateA', 642, 760, 64, 64);
        this.addTile('stone_steps_heavy', 'plateA', 728, 730, 110, 48);
        this.addTile('gothic_shrine_ruin', 'plateA', 855, 730, 48, 110);
    }

    addTile(id, plateKey, sx, sy, sw, sh) {
        this.tileLibrary[id] = { plate: plateKey, x: sx, y: sy, w: sw, h: sh };
    }

    renderMapTile(ctx, tileId, dx, dy, dw, dh) {
        const tile = this.tileLibrary[tileId];
        if (!tile || !this.platesLoaded[tile.plate]) {
            ctx.fillStyle = '#0a0a0d';
            ctx.fillRect(dx, dy, dw, dh);
            return;
        }

        ctx.drawImage(
            this.images[tile.plate],
            tile.x, tile.y, tile.w, tile.h,
            dx, dy, dw, dh
        );
    }
}

window.AetheriaSeamlessMapLoader = AetheriaSeamlessMapLoader;