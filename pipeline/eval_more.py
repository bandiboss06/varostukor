"""Extra ground truth for the accuracy check: Paris, Rome, Barcelona.

Like eval.py, this is hand-written judgement (what a local would name), with approximate
coordinates. Imported by eval.targets(); run e.g. `python eval.py paris rome barcelona -v`.
"""

# --- Paris ---
P = {
    "Oberkampf": (48.8650, 2.3770), "Pigalle": (48.8820, 2.3370), "Marais": (48.8590, 2.3600),
    "Bastille / Lappe": (48.8535, 2.3720), "Canal Saint-Martin": (48.8710, 2.3650), "Rue Saint-Maur": (48.8680, 2.3790),
    "Notre-Dame": (48.8530, 2.3499), "Louvre": (48.8606, 2.3376), "Sacré-Cœur": (48.8867, 2.3431),
    "Invalides": (48.8560, 2.3125), "Panthéon": (48.8462, 2.3460), "Assemblée": (48.8620, 2.3185),
    "Abbesses": (48.8844, 2.3383), "Batignolles": (48.8840, 2.3180), "Belleville": (48.8720, 2.3770),
    "Butte-aux-Cailles": (48.8270, 2.3510), "SoPi": (48.8790, 2.3400), "Haut Marais": (48.8630, 2.3620),
    "Charonne": (48.8540, 2.3850), "Saint-Germain": (48.8540, 2.3330), "Commerce": (48.8460, 2.2940),
    "Rue Cler": (48.8560, 2.3060),
    "Champs-Élysées": (48.8698, 2.3076), "Haussmann": (48.8738, 2.3320), "Rivoli": (48.8600, 2.3470),
    "Les Halles": (48.8620, 2.3470), "Opéra": (48.8710, 2.3320), "Av. Montaigne": (48.8660, 2.3050),
    "Luxembourg": (48.8462, 2.3372), "Tuileries": (48.8635, 2.3275), "Buttes-Chaumont": (48.8809, 2.3828),
    "Bois de Boulogne": (48.8620, 2.2490), "Bois de Vincennes": (48.8280, 2.4330), "Parc Monceau": (48.8797, 2.3090),
    "Jardin des Plantes": (48.8440, 2.3590), "Champ de Mars": (48.8556, 2.2986), "Montsouris": (48.8220, 2.3380),
    "Parc de Belleville": (48.8710, 2.3850),
    "Enfants Rouges": (48.8630, 2.3620), "Mouffetard": (48.8420, 2.3500), "Aligre": (48.8490, 2.3780),
    "Saint-Sulpice": (48.8510, 2.3350),
}
P_NIGHT = ["Oberkampf", "Pigalle", "Marais", "Bastille / Lappe", "Canal Saint-Martin", "Rue Saint-Maur"]
P_LOCAL = ["Abbesses", "Batignolles", "Belleville", "Butte-aux-Cailles", "SoPi", "Haut Marais", "Charonne",
           "Canal Saint-Martin", "Saint-Germain", "Commerce", "Rue Cler"]
P_PARKS = ["Luxembourg", "Tuileries", "Buttes-Chaumont", "Bois de Boulogne", "Bois de Vincennes", "Parc Monceau",
           "Jardin des Plantes", "Champ de Mars", "Montsouris", "Parc de Belleville"]
P_CASES = {
    "VII. ker. Gozsdu": P_NIGHT, "Kazinczy utca": P_NIGHT,
    "Várnegyed": ["Notre-Dame", "Louvre", "Sacré-Cœur", "Invalides", "Panthéon"],
    "Parlament": ["Assemblée", "Invalides", "Louvre"],
    "Lövőház utca": P_LOCAL, "Bartók Béla út": P_LOCAL,
    "Váci utca": ["Rivoli", "Les Halles", "Opéra", "Haussmann", "Champs-Élysées"],
    "Andrássy út": ["Champs-Élysées", "Av. Montaigne", "Haussmann", "Opéra"],
    "Margitsziget": P_PARKS, "Városliget": P_PARKS,
    "Gellérthegy": ["Sacré-Cœur", "Buttes-Chaumont", "Parc de Belleville", "Montsouris"],
    "Normafa": ["Bois de Boulogne", "Bois de Vincennes", "Buttes-Chaumont"],
    "Nagycsarnok": ["Enfants Rouges", "Mouffetard", "Aligre", "Les Halles"],
    "Ráday utca": P_LOCAL + P_NIGHT,
    "Újlipótváros": ["Batignolles", "Commerce", "Rue Cler", "Butte-aux-Cailles", "Charonne", "Haut Marais"],
    "Bazilika": ["Notre-Dame", "Sacré-Cœur", "Saint-Sulpice", "Louvre", "Panthéon"],
}

# --- Rome ---
R = {
    "Trastevere": (41.8890, 12.4700), "Pigneto": (41.8890, 12.5280), "San Lorenzo": (41.8980, 12.5150),
    "Testaccio": (41.8780, 12.4760), "Monti": (41.8950, 12.4930), "Campo de' Fiori": (41.8955, 12.4722),
    "Colosseo": (41.8902, 12.4922), "Pantheon": (41.8986, 12.4769), "Navona": (41.8992, 12.4731),
    "San Pietro": (41.9022, 12.4539), "Campidoglio": (41.8933, 12.4828), "Castel Sant'Angelo": (41.9031, 12.4663),
    "Montecitorio": (41.9009, 12.4785),
    "Prati": (41.9070, 12.4620), "Ostiense": (41.8700, 12.4800), "Garbatella": (41.8620, 12.4900),
    "Trieste/Coppedè": (41.9180, 12.5020),
    "Via del Corso": (41.9030, 12.4810), "Spagna/Condotti": (41.9055, 12.4800), "Cola di Rienzo": (41.9070, 12.4650),
    "Trevi": (41.9009, 12.4833), "Via Veneto": (41.9070, 12.4890),
    "Villa Borghese": (41.9140, 12.4850), "Villa Pamphili": (41.8860, 12.4520), "Villa Ada": (41.9310, 12.4980),
    "Gianicolo": (41.8910, 12.4610), "Pincio": (41.9110, 12.4790), "Circo Massimo": (41.8860, 12.4850),
    "Villa Celimontana": (41.8850, 12.4960), "Aventino": (41.8830, 12.4800), "Acquedotti": (41.8530, 12.5580),
    "Monte Mario": (41.9300, 12.4500),
    "Mercato Testaccio": (41.8760, 12.4750), "Mercato Trionfale": (41.9080, 12.4520), "Piazza Vittorio": (41.8940, 12.5060),
    "Santa Maria Maggiore": (41.8976, 12.4984),
}
R_NIGHT = ["Trastevere", "Pigneto", "San Lorenzo", "Testaccio", "Monti", "Campo de' Fiori"]
R_LOCAL = ["Monti", "Trastevere", "Prati", "Testaccio", "Pigneto", "Ostiense", "San Lorenzo", "Garbatella",
           "Trieste/Coppedè"]
R_PARKS = ["Villa Borghese", "Villa Pamphili", "Villa Ada", "Gianicolo", "Pincio", "Circo Massimo",
           "Villa Celimontana", "Aventino", "Acquedotti"]
R_CASES = {
    "VII. ker. Gozsdu": R_NIGHT, "Kazinczy utca": R_NIGHT,
    "Várnegyed": ["Colosseo", "Pantheon", "Navona", "San Pietro", "Campidoglio", "Castel Sant'Angelo"],
    "Parlament": ["Montecitorio", "Pantheon", "Campidoglio"],
    "Lövőház utca": R_LOCAL, "Bartók Béla út": R_LOCAL,
    "Váci utca": ["Via del Corso", "Spagna/Condotti", "Trevi", "Cola di Rienzo"],
    "Andrássy út": ["Via Veneto", "Spagna/Condotti", "Via del Corso"],
    "Margitsziget": R_PARKS, "Városliget": R_PARKS,
    "Gellérthegy": ["Gianicolo", "Aventino", "Pincio", "Monte Mario"],
    "Normafa": ["Villa Pamphili", "Villa Ada", "Monte Mario", "Acquedotti"],
    "Nagycsarnok": ["Mercato Testaccio", "Mercato Trionfale", "Piazza Vittorio", "Campo de' Fiori"],
    "Ráday utca": R_LOCAL + R_NIGHT,
    "Újlipótváros": ["Prati", "Trieste/Coppedè", "Garbatella", "Testaccio", "Monti"],
    "Bazilika": ["San Pietro", "Pantheon", "Santa Maria Maggiore", "Navona"],
}

# --- Barcelona ---
C = {
    "El Born": (41.3850, 2.1820), "El Raval": (41.3800, 2.1690), "Gràcia": (41.4030, 2.1570),
    "Poble-sec / Blai": (41.3740, 2.1640), "Plaça Reial": (41.3800, 2.1750), "Port Olímpic": (41.3880, 2.1980),
    "Catedral": (41.3840, 2.1760), "Sagrada Família": (41.4036, 2.1744), "Santa Maria del Mar": (41.3836, 2.1820),
    "Castell de Montjuïc": (41.3640, 2.1660), "Parlament": (41.3880, 2.1890), "Sant Jaume": (41.3826, 2.1770),
    "Sant Antoni": (41.3780, 2.1600), "Poblenou": (41.4000, 2.2020), "Eixample Esquerra": (41.3880, 2.1550),
    "Sant Gervasi": (41.4010, 2.1450), "Barceloneta": (41.3800, 2.1890),
    "Passeig de Gràcia": (41.3930, 2.1640), "Portal de l'Àngel": (41.3860, 2.1730), "La Rambla": (41.3810, 2.1730),
    "Rambla Catalunya": (41.3920, 2.1620), "Diagonal": (41.3950, 2.1550),
    "Ciutadella": (41.3880, 2.1870), "Montjuïc gardens": (41.3680, 2.1600), "Park Güell": (41.4145, 2.1527),
    "Tibidabo": (41.4220, 2.1190), "Putxet": (41.4080, 2.1430), "Bunkers del Carmel": (41.4190, 2.1620),
    "Laberint": (41.4400, 2.1460), "Diagonal Mar": (41.4090, 2.2160),
    "Boqueria": (41.3817, 2.1716), "Santa Caterina": (41.3860, 2.1780), "Mercat Sant Antoni": (41.3790, 2.1620),
}
C_NIGHT = ["El Born", "El Raval", "Gràcia", "Poble-sec / Blai", "Plaça Reial", "Port Olímpic"]
C_LOCAL = ["Gràcia", "Sant Antoni", "Poblenou", "Eixample Esquerra", "El Born", "Poble-sec / Blai", "Sant Gervasi",
           "Barceloneta"]
C_PARKS = ["Ciutadella", "Montjuïc gardens", "Park Güell", "Tibidabo", "Putxet", "Bunkers del Carmel", "Laberint",
           "Diagonal Mar"]
C_CASES = {
    "VII. ker. Gozsdu": C_NIGHT, "Kazinczy utca": C_NIGHT,
    "Várnegyed": ["Catedral", "Santa Maria del Mar", "Castell de Montjuïc", "Sant Jaume", "Sagrada Família"],
    "Parlament": ["Parlament", "Sant Jaume"],
    "Lövőház utca": C_LOCAL, "Bartók Béla út": C_LOCAL,
    "Váci utca": ["Portal de l'Àngel", "La Rambla", "Passeig de Gràcia"],
    "Andrássy út": ["Passeig de Gràcia", "Rambla Catalunya", "Diagonal"],
    "Margitsziget": C_PARKS, "Városliget": C_PARKS,
    "Gellérthegy": ["Montjuïc gardens", "Castell de Montjuïc", "Bunkers del Carmel", "Park Güell", "Putxet"],
    "Normafa": ["Tibidabo", "Laberint", "Bunkers del Carmel", "Park Güell"],
    "Nagycsarnok": ["Boqueria", "Santa Caterina", "Mercat Sant Antoni"],
    "Ráday utca": C_LOCAL + C_NIGHT,
    "Újlipótváros": ["Eixample Esquerra", "Sant Gervasi", "Sant Antoni", "Poblenou", "Gràcia"],
    "Bazilika": ["Sagrada Família", "Catedral", "Santa Maria del Mar"],
}

MORE = {"paris": (P, P_CASES), "rome": (R, R_CASES), "barcelona": (C, C_CASES)}
