"""在素材目录里运行，下载 Poly Haven 的 CC0 素材"""
from ph import *
M=['SchoolChair_01','SchoolDesk_01','bunsen_burner','chemistry_set','vintage_microscope','steel_frame_shelves_01','drawer_cabinet','painted_wooden_cabinet','modern_wooden_cabinet','wooden_display_shelves_01','wall_clock','retro_multimeter','book_encyclopedia_set_01','binder_notebook','clipboard','stationery_supplies','desk_lamp_arm_01','potted_plant_01','potted_plant_02','potted_plant_04','metal_stool_01','standing_chalkboard_01','classic_laptop','magnifying_glass_01','modern_ceiling_lamp_01','cardboard_box_01','vintage_radio_transceiver','lightbulb_01']
T=['wood_table_001','wood_table','laminate_floor_02','terrazzo_tiles','running_track','rubberized_track','rectangular_parquet','diagonal_parquet','granite_tile','painted_plaster_wall','blue_metal_plate','linoleum_brown']
def s(f,*a):
    try: return f(*a)
    except Exception as e: return (a,repr(e)[:80])
with cf.ThreadPoolExecutor(8) as x:
    J=[x.submit(s,model,m) for m in M]+[x.submit(s,tex,t) for t in T]+[x.submit(s,hdri,h) for h in ('suburban_football_field','stadium_01','school_hall','netball_court','suburban_soccer_park')]
    for j in J: print(j.result())
os.makedirs('k4',exist_ok=True); p='k4/stadium_4k.hdr'
if not os.path.exists(p): open(p,'wb').write(g(files('stadium_01')['hdri']['4k']['hdr']['url']))
