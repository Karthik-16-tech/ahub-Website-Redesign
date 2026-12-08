"""Update DB image URLs to match actual files on disk."""

import pymysql

conn = pymysql.connect(host='localhost', user='root', password='root123', database='ahub_db')
cursor = conn.cursor()

# 1. Fix case studies - update to S3 URLs
case_study_fixes = [
    (1, 'https://dtfhihp4ovn79.cloudfront.net/case_studies/GNY.AI.png'),
    (2, 'https://dtfhihp4ovn79.cloudfront.net/case_studies/Green+jams.png'),
    (3, 'https://dtfhihp4ovn79.cloudfront.net/case_studies/interview+buddy.png'),
]
for cid, url in case_study_fixes:
    cursor.execute('UPDATE case_studies SET image_url = %s WHERE id = %s', (url, cid))
    print(f'Updated case_study {cid} -> {url}')

# 2. Fix vision-mission - update to S3 URLs
cursor.execute("SELECT id, section_type FROM vision_mission")
for row in cursor.fetchall():
    vid, stype = row
    if stype == 'vision':
        url = 'https://dtfhihp4ovn79.cloudfront.net/vision_and+_roadmap/vision.jpg'
    else:
        url = 'https://dtfhihp4ovn79.cloudfront.net/vision_and+_roadmap/mission.jpeg'
    cursor.execute('UPDATE vision_mission SET image_url = %s WHERE id = %s', (url, vid))
    print(f'Updated vision_mission {vid} ({stype}) -> {url}')

# 2b. Fix roadmap & milestones - update to S3 URLs
cursor.execute("UPDATE roadmaps SET image_url = 'https://dtfhihp4ovn79.cloudfront.net/vision_and+_roadmap/roadmap.png'")
print('Updated roadmap image_url to S3')

milestone_fixes = [
    ('2021-2022', 'https://dtfhihp4ovn79.cloudfront.net/vision_and+_roadmap/2021-2022.png'),
    ('2022-2023', 'https://dtfhihp4ovn79.cloudfront.net/vision_and+_roadmap/2022-2023.png'),
    ('2023-2024', 'https://dtfhihp4ovn79.cloudfront.net/vision_and+_roadmap/2023-2024.png'),
]
for yl, url in milestone_fixes:
    cursor.execute("UPDATE milestones SET image_url = %s WHERE year_label = %s", (url, yl))
    print(f'Updated milestone {yl} -> {url}')

# 3. Fix infrastructure - update to S3 URLs
infra_fixes = [
    ("hero", "Hero Image", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg"),
    ("side", "Collaborative Environment", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png"),
    ("side", "Events & Community Spaces", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/confenrce+hall.jpg"),
    ("side", "Advanced Research Facilities", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg"),
    ("side", "Facility Gallery", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg"),
    ("gallery", "Coworking Space", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg"),
    ("gallery", "Startup Bays", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png"),
    ("gallery", "Event Hall", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/confenrce+hall.jpg"),
    ("gallery", "Seminar Room", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png"),
    ("gallery", "Innovation Labs", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg"),
    ("masonry", "AHUB Campus", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg"),
    ("masonry", "IoT & Robotics Lab", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg"),
    ("masonry", "Collaborative Zones", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/collabrative+environment.png"),
    ("masonry", "Conference Hall", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/confenrce+hall.jpg"),
    ("masonry", "Founder Workspace", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/ahub.jpg"),
    ("masonry", "Research Lab", "https://dtfhihp4ovn79.cloudfront.net/Infrastructure/iot+labs.jpeg"),
]
for sec, lbl, url in infra_fixes:
    cursor.execute("UPDATE infrastructure_items SET image_url = %s WHERE section = %s AND label = %s", (url, sec, lbl))
# 4. Fix partners - update to S3 URLs
partner_s3_file_map = {
    'acir.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/acir.jpg',
    'alcove.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/alcove.jpg',
    'atpi.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/atpi.jpg',
    'avanti.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/avanti.png',
    'cii.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/cii.png',
    'digifac.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/digifac.png',
    'ed.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/ed.jpg',
    'gait_solutions.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/gait_solutions.png',
    'icompass.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/icompass.png',
    'meity.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/meity.jpg',
    'ministry of sceince.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/ministry+of+sceince.png',
    'ministry+of+sceince.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/ministry+of+sceince.png',
    'msme-logo-p.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/msme-logo-p.png',
    'nasscom.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/nasscom.png',
    'ni-msme.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/Ni-msme.png',
    'pbl_trnasport.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/pbl_trnasport.png',
    'purude.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/purude.jpg',
    'rosys.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/rosys.jpg',
    'sandhya_aqua.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/sandhya_aqua.jpg',
    'sandlogic.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/sandlogic.jpg',
    'tie_women.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/tie_women.jpg',
    'tie-u.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/TiE-U.png',
    'tie.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/tie.jpg',
    'wageningen.png': 'https://dtfhihp4ovn79.cloudfront.net/Partners/wageningen.png',
    'young indians.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/young+indians.jpg',
    'young+indians.jpg': 'https://dtfhihp4ovn79.cloudfront.net/Partners/young+indians.jpg',
}

cursor.execute("SELECT id, name, logo_url FROM partners")
for pid, pname, plogo in cursor.fetchall():
    new_url = None
    if plogo:
        filename = plogo.split('/')[-1].lower()
        if filename in partner_s3_file_map:
            new_url = partner_s3_file_map[filename]
    if not new_url:
        pname_lower = pname.lower()
        for k, v in partner_s3_file_map.items():
            core_k = k.split('.')[0].replace('_', ' ').replace('-', ' ').replace('+', ' ')
            if core_k in pname_lower:
                new_url = v
                break
    if new_url:
        cursor.execute("UPDATE partners SET logo_url = %s WHERE id = %s", (new_url, pid))
        print(f"Updated partner {pid} ({pname}) -> {new_url}")

# 5. Fix startup_events - update to S3 URLs
event_s3_title_map = [
    ("Agriculture Entrepreneur", "https://dtfhihp4ovn79.cloudfront.net/startup_events/agriculture-entrepreneurship.webp"),
    ("Andhra Teck League", "https://dtfhihp4ovn79.cloudfront.net/startup_events/andhra-teck-league-2023.webp"),
    ("HackAP Arts", "https://dtfhihp4ovn79.cloudfront.net/startup_events/hackap-arts-culture.jpg"),
    ("IGNITE Program", "https://dtfhihp4ovn79.cloudfront.net/startup_events/ignite-program-2026.jpg"),
    ("Energy Distribution", "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-nov-2024-1.jpg"),
    ("Waste Management", "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-may-2025.jpg"),
    ("Marine Biotech", "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup-saturdays-sep-2025.jpg"),
    ("Health, Bio", "https://dtfhihp4ovn79.cloudfront.net/startup_events/health-biomed-ideathon-2023.jpg"),
    ("ISBA CXO", "https://dtfhihp4ovn79.cloudfront.net/startup_events/isba-cxo-connect-2025.webp"),
    ("Marketing & Customer", "https://dtfhihp4ovn79.cloudfront.net/startup_events/marketing-customer-acquisition.jpg"),
    ("Ideathon at", "https://dtfhihp4ovn79.cloudfront.net/startup_events/IMG_3883.jpg"),
    ("Women Entrepreneurship", "https://dtfhihp4ovn79.cloudfront.net/startup_events/women_tie.jpeg"),
    ("Monthly Meetup", "https://dtfhihp4ovn79.cloudfront.net/startup_events/startup+starurdays.jpg"),
]

for title, url in event_s3_title_map:
    cursor.execute("UPDATE startup_events SET image_url = %s WHERE title LIKE %s", (url, f"%{title}%"))
    print(f"Updated startup_event matching '{title}' -> {url}")

# 6. Fix startups - update to S3 URLs
startup_s3_file_map = {
    "agri dna": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/agri+dna.jpg",
    "antar iot": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/antar+iot.png",
    "austhraa": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/austhraa_motors_logo.jpg",
    "billbo": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/billbo.jpg",
    "bizpro": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/bizpro.png",
    "cirus": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/cirus.jpg",
    "data foundry": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/data+foundary.png",
    "datafoundry": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/data+foundary.png",
    "der auto bot": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/der+auto+bot.jpg",
    "digiot ai": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/digiotai.jpg",
    "digiotai": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/digiotai.jpg",
    "edumoon": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/edumoon.png",
    "furpsq": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/furpsq.jpg",
    "green jams": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/greenjams_logo.jpg",
    "greenjams": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/greenjams_logo.jpg",
    "happy drivers": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/happy+drivers.jpg",
    "house insta": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/house+insta.png",
    "icompass": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/icompass.png",
    "innoccito": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/innoccito.jpg",
    "interview buddy": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/interview+buddy.png",
    "ipmg": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/ipmg.jpg",
    "jaitra": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/jaitra.jpg",
    "jnana": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/jnana.jpg",
    "joora": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/joora_drone_consultants_logo.jpg",
    "matric services": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/matric+services.png",
    "nest webhost": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/nest+webhost.png",
    "nr techcreatz": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/nr+techcreatz.png",
    "pick a book": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/pick+a+book.png",
    "return trucks": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/retruntrucks_logo.jpg",
    "rolls mama": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/rolls+mama.jpg",
    "sandlogic": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/sandlogic.png",
    "schemax": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/schemax.png",
    "sconex": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/sconex.jpg",
    "spice route": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/spice+route.jpg",
    "spot times": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/spot+times.png",
    "spotimes": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/spot+times.png",
    "starbeat": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/starbeat.jpg",
    "starry stories": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/starry+stories.png",
    "sweya": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/sweya.png",
    "talent spotify": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/talentspotify_logo.jpg",
    "talentspotify": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/talentspotify_logo.jpg",
    "taramandal": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/taramandal.jpg",
    "tessrac": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/tessrac_logo.jpg",
    "train dhaba": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/train+dhaba.avif",
    "vihaan": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/vihaan.jpg",
    "vyomastra": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/vyomastra.jpg",
    "vyomstra": "https://dtfhihp4ovn79.cloudfront.net/startup_portfolio/vyomastra.jpg",
}

cursor.execute("SELECT id, name, logo_url FROM startups")
for sid, sname, slogo in cursor.fetchall():
    new_url = None
    sname_norm = sname.lower().replace(' ', '').replace('-', '').replace('_', '').replace('+', '')
    for k, v in startup_s3_file_map.items():
        k_norm = k.lower().replace(' ', '').replace('-', '').replace('_', '').replace('+', '')
        if k_norm == sname_norm or k_norm in sname_norm or sname_norm in k_norm:
            new_url = v
            break
    if not new_url and slogo:
        fname = slogo.split('/')[-1].lower().replace(' ', '').replace('-', '').replace('_', '').replace('+', '').split('.')[0]
        for k, v in startup_s3_file_map.items():
            k_norm = k.lower().replace(' ', '').replace('-', '').replace('_', '').replace('+', '')
            if k_norm in fname or fname in k_norm:
                new_url = v
                break
    if new_url:
        cursor.execute("UPDATE startups SET logo_url = %s WHERE id = %s", (new_url, sid))
        print(f"Updated startup {sid} ({sname}) -> {new_url}")
    else:
        print(f"NOT matched startup {sid} ({sname}) logo: {slogo}")

# 7. Fix events (calendar) - update to S3 URLs
calendar_event_s3_map = [
    ("Drone Race", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/drone-race-2026.jpg"),
    ("IDEA BOUT", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/idea-bout-2026.jpg"),
    ("Been There", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/been+there+done+that.jpeg"),
    ("Natural Farming", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/natural-farming-exhibition.jpg"),
    ("Pre-AI Summit", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/pre-ai-summit.jpg"),
    ("First Customers", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/startup-first-customers.webp"),
    ("Spark Nation", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/codium-spark-hackathon.jpg"),
    ("Urvikrithi", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/wsw-2k25-ideathon.heic"),
    ("HackAP Hackathon 17", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/hackap-hackathon-17.jpg"),
    ("HackAP Hackathon", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/hackap-hackathon-17.jpg"),
    ("Yukthi", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/yu-program-registration.webp"),
    ("Idea Surge", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/idea-surge-2025.jpg"),
    ("HackAP Hackathon 15", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/hackap-hackathon-15.webp"),
    ("HackAP Hackathon 13", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/hackap-hackathon-13.jpg"),
    ("DevFest", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/ahub-devfest-2024.webp"),
    ("Maker's Spirit", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/register-luma-sbo2nqar.jpg"),
    ("Startup Success Days", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/google+starup+success+days.jpg"),
    ("Startup Saturday", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/startup+saturday.jpeg"),
    ("Andhra Tech League", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/andhra+texh+league.jpg"),
    ("HackAP Agritech", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/Hackap+agritech+hackathon.jpg"),
    ("Runnin Wild", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/runnin+wild.jpeg"),
    ("Student Design", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/eds+stduet+design+competittion.jpeg"),
    ("Eyes Wide Shut", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/eyes+wide+shut.jpg"),
    ("Ideathon", "https://dtfhihp4ovn79.cloudfront.net/event_calendar/ideathon.jpg"),
]

cursor.execute("SELECT id, title, image_url FROM events")
for eid, etitle, eimg in cursor.fetchall():
    new_url = None
    for k, v in calendar_event_s3_map:
        if k.lower() in etitle.lower():
            new_url = v
            break
    if new_url:
        cursor.execute("UPDATE events SET image_url = %s WHERE id = %s", (new_url, eid))
        print(f"Updated event {eid} ({etitle}) -> {new_url}")
    else:
        print(f"Not matched event {eid} ({etitle})")

# 8. Fix incubator_cards - update to S3 URLs
incubator_s3_map = [
    ("au element", "https://dtfhihp4ovn79.cloudfront.net/incubators/au+element+ahub.jpg"),
    ("marine", "https://dtfhihp4ovn79.cloudfront.net/incubators/marine+ahub.jpg"),
    ("nasscom", "https://dtfhihp4ovn79.cloudfront.net/incubators/nasscom+ahub.jpg"),
    ("didgifac", "https://dtfhihp4ovn79.cloudfront.net/incubators/didgifac.jpg"),
    ("digifac", "https://dtfhihp4ovn79.cloudfront.net/incubators/didgifac.jpg"),
    ("ahub", "https://dtfhihp4ovn79.cloudfront.net/incubators/ahub.jpg"),
]
try:
    cursor.execute("SELECT id, heading, image_url FROM incubator_cards")
    for icid, ichead, icimg in cursor.fetchall():
        new_url = None
        for k, v in incubator_s3_map:
            if k.lower() in ichead.lower():
                new_url = v
                break
        if new_url:
            cursor.execute("UPDATE incubator_cards SET image_url = %s WHERE id = %s", (new_url, icid))
            print(f"Updated incubator_card {icid} ({ichead}) -> {new_url}")
except Exception as e:
    print("No incubator_cards table or skipped:", e)

conn.commit()
conn.close()
print('\nAll DB updates applied successfully')
