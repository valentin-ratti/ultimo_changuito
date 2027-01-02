import os
exec(open(os.path.join(os.getcwd(),'art/sculpt.py')).read())
# Coat, trim, hair, complexion, pants, accessory, hair style, orientation
actors=[
('16AD97','47DBBB','36251F','EDAC74','183347','hero','wave',0),
('E79247','FEC674','473020','BF754E','38506A','phone','curls',1),
('7298B0','A7CBD8','E4B269','F1BC86','384853','bag','bun',0),
('D76556','F5836B','2E2220','B0724D','3C3043','','bob',1),
('EFE4CC','FFF4DF','54362B','DC9B70','305064','satchel','part',1),
('658572','93AC84','282123','9E6246','3A3737','bag','curls',0),
('8A77AB','B8A8C6','683926','E6A478','353A59','phone','bun',1),
('D7AB49','F9D45F','462822','C57E50','414347','','cap',0),
('405678','566D91','C6BFB1','F1BC8A','323542','bag','part',1),
('93B5A6','C4DCC9','9D5A38','F1B485','324350','satchel','bob',0),
('A84F37','D58157','3E2D26','95583E','343247','','wave',1),
('E4CEB1','F4E5D1','362723','BA8059','456772','satchel','cap',0)]
def person(idx,t):
    global root
    coat,trim,hair,skin,pant,acc,style,face=actors[idx]
    orig=root.copy()
    stride=cos(t)
    sway=sin(t)
    bounce=.025*(1-stride**2)
    h=idx==0
    for i in (-1,1):
        y=i*stride*(.454 if h else .375)
        raised=max(0,-sway*i)
        z=.096+raised*.14
        x=i*(.139+.022*raised)
        segment(pant,(.131*i,-.035,.7),(x,y*.71,.426+raised*.04),.115)
        segment(pant,(x,y*.71,.426+raised*.04),(x,y-.011,z+.068),.086)
        box('EAE6D6',x,y+.031,z-.034,.17,.30,.105,.051,-i*.05)
        box('194054' if h else '37323A',x,y+.025,z+.015,.165,.29,.124,.061,-i*.05)
        box('F8F4D7' if h or idx%2==0 else 'B09376',x,y+.107,z+.042,.158,.127,.069,.031)
        for j in (0,1):
            box('E0E9E6',x,y+.05*j,z+.077,.104,.017,.013,.005)
    root=orig@Matrix.Translation((.023*sway,.0,bounce))@Matrix.Rotation(.118*stride,4,'Z')
    ball(coat,0,0,1.01,.384,.262,.438)
    ball(coat,0,-.02,1.248,.432,.254,.268)
    ball(trim,0,.008,1.449,.274,.222,.07)
    for i in (-1,1):
        m=-i*stride*(1 if h else .83)
        phone=acc=='phone' and i==1
        elbow=(.466*i,.248*m-.033,1.125-.08*(1-m*m))
        wrist=(.487*i,.373*m+.073,.97+.118*m+.092*m*m)
        if phone:
            elbow=(.466,.196,1.13)
            wrist=(.37,.41,1.31)
        a=(.357*i,0,1.325)
        ball(coat,*a,.148,.155,.17)
        segment(coat,a,elbow,.129)
        ball(coat,*elbow,.115)
        segment(coat,elbow,wrist,.105)
        ball(trim,*wrist,.094,.095,.086)
        hand=Vector(wrist)+Vector((-.009*i,.067,-.045))
        ball(skin,*hand,.081,.105,.086)
        ball(skin,hand.x-i*.058,hand.y+.014,hand.z+.015,.04,.060,.049)
        if phone:
            box('242837',.334,.494,1.388,.148,.251,.046,.021,.158)
            box('B3DEDC',.334,.494,1.414,.125,.215,.013,.006,.158)
    if acc=='hero' or acc=='bag':
        pack='FF8625' if h else ('986040' if idx in (5,8) else '364D62')
        mid='FFB039' if h else ('C08152' if idx in (5,8) else '507286')
        for i in (-1,1):
            segment(pack,(.28*i,.129,1.388),(.244*i,-.216,1.355),.038)
        box(pack,0,-.284,1.194,.557,.287,.47,.121)
        box(mid,0,-.303,1.38,.497,.192,.136,.063)
        box(pack,0,-.424,1.188,.408,.143,.224,.069)
        box('562D24',0,-.388,1.40,.346,.026,.037,.011)
        box('F4DEB9',.119,-.411,1.412,.041,.063,.025,.009)
        if h: box('FFE9BC',0,-.482,1.263,.147,.028,.069,.013)
    elif acc=='satchel':
        box('80492B',-.346,-.221,1.031,.21,.227,.333,.062,.23)
        segment('975734',(-.325,-.22,1.21),(.232,-.18,1.445),.026)
    elif idx in (3,10,7):
        ball(trim,0,-.185,1.378,.328,.16,.176)
    root=orig@Matrix.Translation((.024*sway,.066,bounce))@Matrix.Rotation(.05*stride+.023*cos(2*t),4,'Z')
    ball(skin,0,.008,1.666,.259,.244,.294)
    for i in (-1,1):ball(skin,i*.248,.012,1.663,.048,.057,.071)
    ball(skin,0,.248,1.678,.056,.048,.048)
    ball(hair,0,-.049,1.794,.278,.255,.226)
    if style=='wave' or style=='part':
        ball(hair,.048,.102,1.874,.243,.14,.145,.31)
        ball(hair,-.177,.078,1.855,.117,.144,.123,.19)
        if style=='wave':
            ball(hair,.104,.137,1.908,.17,.139,.132,.33)
            ball(hair,-.078,.113,1.946,.177,.128,.093,.42)
            ball(hair,-.17,.046,1.899,.126,.146,.124,-.18)
    if style=='bob':
        ball(hair,0,-.092,1.69,.319,.293,.331)
        for i in (-1,1):ball(hair,.212*i,.065,1.734,.104,.154,.237,-.32*i)
    if style=='bun':
        ball(hair,0,-.073,1.845,.285,.257,.195)
        ball('BD5541',0,-.268,1.979,.134,.145,.089)
        ball(hair,0,-.269,2.045,.16,.162,.151)
    if style=='curls':
        rand=random.Random(514)
        for k in range(12):
            ang=k*pi/6
            ball(hair,.212*cos(ang),.205*sin(ang),1.884+rand.random()*.059,.089+rand.random()*.043)
        ball(hair,0,0,1.928,.209,.205,.132)
    if style=='cap':
        cap='BE4E27' if idx==7 else '364765'
        ball(cap,0,.207,1.917,.25,.222,.057)
        ball(cap,0,0,1.876,.306,.29,.204)
        ball(trim,0,0,2.077,.031,.031,.017)
    root=orig
unit=1.58
test='--test' in sys.argv
n=3 if test else 16
for row in range(len(actors)):
    for col in range(n):
        location(col*unit,-row*unit,actors[row][-1]*pi)
        person(row,2*pi*col/(7 if test else n))
render('sample' if test else 'people',n,len(actors),unit,144,54)
