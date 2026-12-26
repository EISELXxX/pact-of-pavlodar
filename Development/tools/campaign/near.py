# Помощники для стран-соседей: духи, фокусы, события, решения, тексты.
import re,os
M='D:/Work/HOI4 MODS/PACT OF PAVLODAR/Development/campaign-user/mod/pact_nations/'
def wr(p,t):
    os.makedirs(os.path.dirname(M+p),exist_ok=True); open(M+p,'w',encoding='utf-8',newline='\n').write(t)
def rd(p): return open(M+p,encoding='utf-8-sig').read()
GO='\\n\\n§RЧто делать.§! '
def B(s,t,n,slots=0):
    prov={'coastal_bunker':' province = { all_provinces = yes limit_to_coastal = yes }','naval_base':' province = { all_provinces = yes limit_to_naval_base = yes }','bunker':' province = { all_provinces = yes limit_to_border = yes }'}.get(t,'')
    sl=f'add_extra_state_shared_building_slots = {slots} ' if slots else ''
    return f'{s} = {{ if = {{ limit = {{ is_controlled_by = ROOT }} {sl}add_building_construction = {{ type = {t} level = {n} instant_build = yes{prov} }} }} }}'
CIV=lambda s,n=1:B(s,'industrial_complex',n,n)
MIL=lambda s,n=1:B(s,'arms_factory',n,n)
DOCK=lambda s,n=1:B(s,'dockyard',n,n)
INF=lambda s,n=1:B(s,'infrastructure',n)
FORT=lambda s,n=2:B(s,'bunker',n)
COAST=lambda s,n=2:B(s,'coastal_bunker',n)
AIR=lambda s,n=2:B(s,'air_base',n)
RES=lambda t,n,s:f'{s} = {{ if = {{ limit = {{ is_controlled_by = ROOT }} add_resource = {{ type = {t} amount = {n} }} }} }}'
EQ=lambda t,n:f'add_equipment_to_stockpile = {{ type = {t} amount = {n} producer = ROOT }}'
PP=lambda n:f'add_political_power = {n}'
XP=lambda n:f'army_experience = {n}'
MAN=lambda n:f'add_manpower = {n}'
HID=lambda e:f'hidden_effect = {{ {e} }}'
IF=lambda c,e,el='':f'if = {{ limit = {{ {c} }} {e} }}'+(f' else = {{ {el} }}' if el else '')
class Nation:
    def __init__(s,k,tag=''):
        s.k=k;s.tag=tag;s.p='pact_'+k;s.L=[];s.I=[];s.F=[];s.E=[];s.D={};s.C=[];s.S=[];s.seen=set();s.evs=set();s.G=[];s.O='';s.A='';s.T='';s.P=[]
    def loc(s,k,v):
        assert k not in s.seen,('дважды',k); s.seen.add(k); s.L.append(f' {k}:0 "{v}"')
    def TT(s,k,v): k=f'{s.p}_{k}_tt'; s.loc(k,v); return f'custom_effect_tooltip = {k}'
    def CT(s,k,v,trig): k=f'{s.p}_{k}_need'; s.loc(k,v); return f'custom_trigger_tooltip = {{ tooltip = {k} {trig} }}'
    def idea(s,k,name,desc,pic,mod,extra=''):
        k=f'{s.p}_i_{k}'; s.loc(k,name); s.loc(k+'_desc',desc)
        s.I.append(f'\t\t{k} = {{ allowed_civil_war = {{ is_dynamic_country = no }} picture = generic_{pic} allowed = {{ always = no }} removal_cost = -1 {extra+" " if extra else ""}modifier = {{ {mod} }} }}')
        return f'add_ideas = {k}'
    def use(s,k,days=0): return f'add_timed_idea = {{ idea = {s.p}_i_{k} days = {days} }}' if days else f'add_ideas = {s.p}_i_{k}'
    def TECH(s,cat,uses=1,bonus=1.0,name=None): return f'add_tech_bonus = {{ name = {s.p}_{name or cat} bonus = {bonus} uses = {uses} category = {cat} }}'
    def ev(s,n,title,desc,pic,opts,days=60,trig='',imm='',hidden=False,news=False,major=False):
        desc=desc.replace('§Y','§R').replace('|Y0]','|R0]')  # жёлтое на бумаге не читается
        p=f'{s.p}.{n}'; assert n not in s.evs,('событие дважды',p); s.evs.add(n)
        if hidden:
            s.E.append(f'\ncountry_event = {{\n\tid = {p}\n\thidden = yes\n\tis_triggered_only = yes\n'+(f'\ttrigger = {{ {trig} }}\n' if trig else '')+f'\timmediate = {{ {imm} }}\n}}\n'); return p
        s.loc(p+'.t',title); s.loc(p+'.d',desc)
        t=f'\n{"news_event" if news else "country_event"} = {{\n\tid = {p}\n\ttitle = {p}.t\n\tdesc = {p}.d\n\tpicture = GFX_{"news_event" if news else "report_event"}_{pic}\n\tis_triggered_only = yes\n'+('\tmajor = yes\n' if major else '')+f'\ttimeout_days = {days}\n'
        if trig: t+=f'\ttrigger = {{ {trig} }}\n'
        if imm: t+=f'\timmediate = {{ {imm} }}\n'
        for i,(name,tr,ai,ef) in enumerate(opts):
            s.loc(f'{p}.o{i}',name); t+=f'\toption = {{\n\t\tname = {p}.o{i}\n'+(f'\t\ttrigger = {{ {tr} }}\n' if tr else '')+f'\t\tai_chance = {{ factor = {ai} }}\n\t\t{ef}\n\t}}\n'
        s.E.append(t+'}\n'); return p
    def EV(s,n,d=0): return f'country_event = {{ id = {s.p}.{n} days = {d} }}' if d else f'country_event = {s.p}.{n}'
    def to(s,tag,n,d=1): return f'hidden_effect = {{ {tag} = {{ if = {{ limit = {{ exists = yes }} country_event = {{ id = {s.p}.{n} days = {d} }} }} }} }}'
    def f(s,k,x,y,cost,name,desc,ic,ef,pre='',av='',ai=10,ex='',mod='',by=''):
        k=f'{s.p}_{k}'; s.loc(k,name); s.loc(k+'_desc',desc); t=f'\n\tfocus = {{\n\t\tid = {k}\n\t\ticon = GFX_{ic}\n\t\tx = {x}\n\t\ty = {y}\n\t\tcost = {cost}\n'
        for q in pre.split(): t+='\t\tprerequisite = { '+' '.join(f'focus = {s.p}_{z}' for z in q.split('|'))+' }\n'
        if ex: t+='\t\tmutually_exclusive = { '+' '.join(f'focus = {s.p}_{q}' for q in ex.split())+' }\n'
        if av: t+=f'\t\tavailable = {{ {av} }}\n\t\tcancel_if_invalid = no\n'
        if by: t+=f'\t\tbypass = {{ {by} }}\n'
        t+=f'\t\tai_will_do = {{ factor = {ai}{" "+mod if mod else ""} }}\n\t\tcompletion_reward = {{ {ef} }}\n\t}}\n'; s.F.append(t)
    def WG(s,tag,claims,gen,typ='take_claimed_state'):
        c=' '.join(f'add_state_claim = {x}' for x in claims); g=f' generator = {{ {" ".join(map(str,gen))} }}' if gen else ''
        # компьютер, получив повод, нападает в тот же день, поэтому за него войну начинает сюжет (флаги ready_*)
        return f'if = {{ limit = {{ {tag} = {{ exists = yes }} }} {c} if = {{ limit = {{ is_ai = no }} create_wargoal = {{ type = {typ} target = {tag}{g} }} }} }}'
    def dec(s,cat,k,name,desc,icon,body):
        k=f'{s.p}_{k}'; s.loc(k,name); s.loc(k+'_desc',desc); s.D.setdefault(cat,[]).append(f'\t{k} = {{\n\t\ticon = {icon}\n{body}\t}}\n')
    def cat(s,k,name,desc,icon,vis,pr=250): s.loc(k,name); s.loc(k+'_desc',desc); s.C.append(f'{k} = {{ icon = {icon} priority = {pr} visible_when_empty = yes visible = {{ {vis} }} }}\n')
    def text(s,name,rows):
        t=f'defined_text = {{\n\tname = {name}\n'
        for i,(tr,v) in enumerate(rows): k=f'{s.p}_{name.lower()}_{i}'; s.loc(k,v); t+=f'\ttext = {{ trigger = {{ {tr or "always = yes"} }} localization_key = {k} }}\n'
        s.G.append(t+'}\n')
    def order(s,path,names):
        """В каком порядке компьютер берёт фокусы. path: a или b, путь выпадает в начале партии"""
        s.P.append((path,names.split()))
    def write(s,tree=None,jumps=()):
        n=f'pact_story_{s.k}.txt'; h=f'# Собирает Development/tools/campaign/near_{s.k}.py. Правь генератор, а не этот файл.\n'
        if s.I: wr('common/ideas/'+n,h+'ideas = {\n\tcountry = {\n'+'\n'.join(s.I)+'\n\t}\n}\n')
        if s.E: wr('events/'+n,h+f'add_namespace = {s.p}\n'+''.join(s.E))
        if s.S: wr('common/scripted_effects/'+n,h+'\n'.join(s.S)+'\n')
        if s.T: wr('common/scripted_triggers/'+n,h+s.T)
        if s.O: wr('common/on_actions/'+n,h+'on_actions = {\n'+s.O+'}\n')
        if s.A: wr('common/ai_strategy/'+n,h+s.A)
        if s.P:
            import re as _r
            have={_r.search(r'id = pact_\w+?_(\w+)',x)[1] for x in s.F}; t=''
            for a,l in s.P:
                assert not set(l)-have,(s.k,a,'нет фокусов',set(l)-have); assert len(l)==len(set(l)),(s.k,a,'повтор')
                if have-set(l): print('   ',s.k,a,'не в порядке:',' '.join(sorted(have-set(l))))
                t+=f'{s.p}_order_{a} = {{\n\tname = "{s.p} {a}"\n\tdesc = ""\n\tallowed = {{ original_tag = {s.tag} }}\n\tenable = {{ has_country_flag = pact_path_{a} }}\n\tabort = {{ has_country_flag = pact_no_order }}\n\tai_national_focuses = {{ '+' '.join(f'{s.p}_{x}' for x in l)+' }\n\tweight = { factor = 1.0 }\n}\n'
            wr('common/ai_strategy_plans/'+n,h+t)
        if s.G: wr('common/scripted_localisation/'+n,h+''.join(s.G))
        if s.C: wr('common/decisions/categories/'+n,h+''.join(s.C))
        if s.D: wr('common/decisions/'+n,h+''.join(f'{c} = {{\n{"".join(d)}}}\n' for c,d in s.D.items()))
        if tree:
            home=tree
            sc=''.join(f'\tshortcut = {{ name = {s.p}_jump_{i} target = {s.p}_{t} trigger = {{ always = yes }} }}\n' for i,(t,_) in enumerate(jumps))
            for i,(_,v) in enumerate(jumps): s.loc(f'{s.p}_jump_{i}',v)
            wr(f'common/national_focus/{s.p}.txt',h+f'focus_tree = {{\n\tid = pact_tree_{s.k}\n\tcountry = {{ factor = 0 modifier = {{ add = 100 original_tag = {s.tag} }} }}\n\tinitial_show_position = {{ focus = {s.p}_{home} }}\n\tcontinuous_focus_position = {{ x = 50 y = 1700 }}\n{sc}'+''.join(s.F)+'}\n')
        for lang in('russian','english'): wr(f'localisation/{lang}/pact_story_{s.k}_l_{lang}.yml',f'\ufeffl_{lang}:\n'+'\n'.join(s.L)+'\n')
        print(s.k,'фокусов',len(s.F),'событий',len(s.E),'духов',len(s.I),'решений',sum(map(len,s.D.values())))
def S1(t,i=None,v=None,**k): return '\tai_strategy = { type = '+t+(f' id = {i}' if i else '')+''.join(f' {a} = {b}' for a,b in k.items())+(f' value = {v}' if v is not None else '')+' }\n'
def plan(name,al,en,body): return f'{name} = {{\n\tallowed = {{ {al} }}\n\tenable = {{ {en} }}\n\tabort_when_not_enabled = yes\n{body}}}\n'
# война соседа против цели: готовится и давит. Сам войну не объявляет: её начинает сюжет
# мир с врагом и всеми, кто пришёл ему на помощь. Кто уже стоит на земле ROOT, тот воюет дальше
def GATE(tag,units):
    """Скоуп: жертва, война уже идёт. Враг приходит через чужую землю: пограничная область, где меньше шести дивизий, достаётся ему за ночь. units: кто пришёл, скоуп жертвы, область в var:pact_gate"""
    return ('if = { limit = { NOT = { has_variable = pact_gate } } pact_near_pick_gate = yes } else_if = { limit = { NOT = { var:pact_gate = { is_controlled_by = PREV } } } pact_near_pick_gate = yes } '
     'if = { limit = { has_variable = pact_gate } set_country_flag = { flag = pact_gate_used value = 1 days = 60 } '
     'if = { limit = { pact_near_gate_held = yes } set_country_flag = { flag = pact_gate_stood value = 1 days = 60 } } '
     f'else = {{ clr_country_flag = pact_gate_stood var:pact_gate = {{ set_state_controller_to = {tag} }} }} '
     f'{units} {tag} = {{ add_timed_idea = {{ idea = pact_near_i_guest days = 60 }} }} }}')
GATE_TT='if = { limit = { has_country_flag = pact_gate_used has_country_flag = pact_gate_stood } custom_effect_tooltip = pact_near_gate_ok_tt } else_if = { limit = { has_country_flag = pact_gate_used } custom_effect_tooltip = pact_near_gate_bad_tt }'
GATE_N='[?pact_gate.GetName]'
def WP(t,d): return f'every_enemy_country = {{ limit = {{ OR = {{ tag = {t} AND = {{ OR = {{ is_in_faction_with = {t} is_subject_of = {t} }} NOT = {{ any_controlled_state = {{ is_owned_by = ROOT }} }} }} }} }} ROOT = {{ white_peace = PREV set_truce = {{ target = PREV days = {d} }} }} }}'
def prep(name,me,t,en,v=60): return plan(name,f'original_tag = {me}',f'{en} {t} = {{ exists = yes }} NOT = {{ has_war_with = {t} }} NOT = {{ is_in_faction_with = {t} }}',S1('antagonize',t,200)+S1('prepare_for_war',t,300)+S1('alliance',t,-500)+S1('front_unit_request',None,v,tag=t))
def push(name,me,t,ex='rush',v=200,sea=False):
    b=S1('conquer',t,300)+S1('front_unit_request',None,v,tag=t)+S1('front_control',None,None,tag=t,ratio='0.0',priority=100,ordertype='front',execution_type=ex,execute_order='yes',manual_attack='yes')
    if sea: b+=S1('invade',t,200)+S1('invasion_unit_request',None,120,tag=t)+S1('front_control',None,None,tag=t,ratio='0.0',priority=100,ordertype='invasion',execute_order='yes')
    return plan(name,f'original_tag = {me}',f'has_war_with = {t}',b)
# ---- дороги: где поставить узел снабжения, решают файлы карты ----
_map={}
def _load():
    import glob,re as _r
    if _map: return
    st={};vp={}
    for q in glob.glob(M+'history/states/*.txt'):
        t=open(q,encoding='utf-8-sig',errors='replace').read(); i=int(_r.search(r'\bid\s*=\s*(\d+)',t)[1])
        st[i]=[int(x) for x in _r.search(r'provinces\s*=\s*\{([^}]*)\}',t)[1].split()]
        vp[i]=[(int(b),int(a)) for a,b in _r.findall(r'victory_points\s*=\s*\{\s*(\d+)\s+(\d+)',t)]
    rail={}
    for l in open(M+'map/railways.txt'):
        w=list(map(int,l.split()))
        for x in w[2:]: rail[x]=rail.get(x,0)+(1 if x in(w[2],w[-1]) else 2)
    _map.update(st=st,vp=vp,rail=rail,hub={int(l.split()[1]) for l in open(M+'map/supply_nodes.txt') if l.split()})
def HUB(*states):
    """Узел снабжения в области: на рельсах, лучше в городе. Где узел уже есть, ничего не делает"""
    _load(); o=[]
    for s in states:
        ps=_map['st'][s]
        if any(p in _map['hub'] for p in ps): continue
        v=dict((p,n) for n,p in _map['vp'][s]); b=max(ps,key=lambda p:(p in _map['rail'],v.get(p,0),_map['rail'].get(p,0)))
        o.append(f'{s} = {{ add_building_construction = {{ type = supply_node level = 1 province = {b} instant_build = yes }} }}')
    return ' '.join(o)
def RAIL(a,b,lvl=3,own=True): return f'build_railway = {{ level = {lvl} build_only_on_allied = {"yes" if own else "no"} start_state = {a} target_state = {b} }}'
def tpl(name,regs,sup):
    r=[];c=0
    for u,n in regs:
        for _ in range(n): r.append(f'{u} = {{ x = {c//4 if sum(k for _,k in regs)>15 else c//3} y = {c%4 if sum(k for _,k in regs)>15 else c%3} }}'); c+=1
    return f'division_template = {{ name = "{name}" is_locked = yes force_allow_recruiting = yes regiments = {{ {" ".join(r)} }} support = {{ {" ".join(f"{u} = {{ x = 0 y = {i} }}" for i,u in enumerate(sup))} }} }}'
def unit(name,count,xp=0.4,owner='PREV',enemy=False,eq=1.0): return f'create_unit = {{ division = "name = \\"{name}\\" division_template = \\"{name}\\" start_experience_factor = {xp} start_equipment_factor = {eq}" owner = {owner} count = {count}{" allow_spawning_on_enemy_provs = yes" if enemy else ""} }}'
