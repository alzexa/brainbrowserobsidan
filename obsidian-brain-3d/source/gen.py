import json,re
CAN="/mnt/user-data/uploads/Documents/Quantum Mind/70 Maps/Canvas/Brain and neuroscience map.canvas"
d=json.load(open(CAN))
nodes={n['id']:n for n in d['nodes']}
def card(i):
    t=nodes[i]['text'].strip()
    title,_,body=t.partition('\n')
    return {"title":title.lstrip('# ').strip(),"text":body.strip()}
CARDS={}
def use(i):
    CARDS[i]=card(i); return i
def hsl(h,s,l): return [h,s,l]
BLUE,RED,ORG,GREY="blue","red","orange","grey"
# surface regions: AAL ids (odd left, even right)
S=lambda *a:[x for i in a for x in (i,i+1)]
R=[]
def reg(id,name,kind,card=None,note=None,atlas=None,shape=None,where=None,blurb=None,hue=None):
    R.append(dict(id=id,name=name,kind=kind,card=use(card) if card else None,note=note,atlas=atlas,shape=shape,blurb=blurb,hue=hue))
E=lambda c,r,mirror=True,rot=None:dict(type="ellipsoid",c=c,r=r,mirror=mirror,rot=rot or [0,0,0])
LOBE="506ccf4dc7b13b25"; USE_LOBE=use(LOBE); LEVELS=use("8cf7fd079df0cced")
# --- cortex (from atlas)
reg("dlpfc","Dorsolateral prefrontal cortex",BLUE,"4766821ed411affb","50 Knowledge/Prefrontal Cortex",S(3,7),hue=222)
reg("vmpfc","Ventromedial / medial prefrontal cortex",BLUE,"536240ca50745d77","50 Knowledge/Default Mode Network - DMN",S(23,25),hue=205)
reg("ofc","Orbitofrontal cortex",BLUE,"caf5a98738b98df8","50 Knowledge/Prefrontal Cortex",S(5,9,15,21,27),hue=238)
reg("broca","Inferior frontal gyrus (Broca's area)",BLUE,None,"50 Knowledge/Neocortex",S(11,13),hue=252,
    blurb="Frontal lobe: speech production (Broca's area, usually left). Also stops actions (response inhibition). From the lobes card on your canvas.")
reg("motor","Motor and premotor cortex",BLUE,None,"50 Knowledge/Neocortex",S(1,19,69),hue=195,
    blurb="Frontal lobe: planning and sending movement (precentral gyrus, supplementary motor area, paracentral lobule). Receives the loop back from the basal ganglia via the thalamus. From the lobes card on your canvas.")
reg("somato","Somatosensory cortex",BLUE,None,"50 Knowledge/Neocortex",S(57),hue=185,
    blurb="Parietal lobe: body sense (touch, position). The insula then turns body signals into felt states. From the lobes card on your canvas.")
reg("parietal","Posterior parietal cortex",BLUE,None,"50 Knowledge/Neocortex",S(59,61,63),hue=262,
    blurb="Parietal lobe: space, where things are, attention. Together with the dorsolateral PFC it forms the **central executive network**. From the lobes and networks cards on your canvas.")
reg("angular","Angular gyrus",BLUE,None,"50 Knowledge/Default Mode Network - DMN",S(65),hue=275,
    blurb="Parietal lobe: a node of the **default mode network** (Raichle 2001): thinking about yourself and others, remembering, imagining the future. Also reading and language (left).")
reg("pcc","Posterior cingulate and precuneus",BLUE,None,"50 Knowledge/Default Mode Network - DMN",S(35,67),hue=288,
    blurb="Inner wall of the parietal lobe: a hub of the **default mode network** (inward thinking, memory, mind-wandering). Cut away the left hemisphere to see it.")
reg("acc","Anterior and mid cingulate cortex (ACC, aMCC)",BLUE,"9c7ac1ca04ddeeab","60 Sources/Readwise/Merged from 50 Knowledge (10 Dec 2026)/Anterior Cingulate Cortex",S(31,33),hue=170)
reg("insula","Insula",BLUE,"c98504418f08ce99","50 Knowledge/Mindfulness",S(29),hue=160)
reg("auditory","Auditory cortex and superior temporal gyrus",BLUE,None,"50 Knowledge/Neocortex",S(79,81),hue=215,
    blurb="Temporal lobe: hearing and language understanding (Wernicke's area, usually left). From the lobes card on your canvas.")
reg("temporal","Temporal cortex (middle and inferior)",BLUE,None,"50 Knowledge/Neocortex",S(83,85,87,89),hue=230,
    blurb="Temporal lobe: faces, objects, meaning and word knowledge. Its inner side holds the amygdala and hippocampus. From the lobes card on your canvas.")
reg("fusiform","Fusiform gyrus",BLUE,None,"50 Knowledge/Neocortex",S(55),hue=245,
    blurb="Underside of the temporal lobe: faces and the visual word form area (reading). A reading network region in dyslexia research.")
reg("parahip","Parahippocampal cortex",BLUE,None,"50 Knowledge/Memory",S(39),hue=180,
    blurb="Inner temporal lobe, the gateway between cortex and hippocampus: context and scenes. Feeds the hippocampus that writes episodic memory.")
reg("visual","Visual cortex (occipital lobe)",BLUE,None,"50 Knowledge/Neocortex",S(43,45,47,49,51,53),hue=200,
    blurb="Occipital lobe: vision. Everything you see is processed here after the thalamus relays it. From the lobes card on your canvas.")
# --- subcortical (schematic positions, MNI mm)
reg("thalamus","Thalamus",GREY,"df9fcb6fe7d5e075","50 Knowledge/The Brain & Neuroscience",shape=E([10,-18,8],[8,13,8]))
reg("hypothalamus","Hypothalamus",RED,"afd76bd08258c665","50 Knowledge/Hypothalamus",shape=E([0,-1,-10],[7,5,5],False))
reg("pituitary","Pituitary gland",RED,"1bf39f542b9bd6fc","50 Knowledge/HPA axis - (hypothalamic-pituitary-adrenal)",shape=E([0,2,-26],[4,4,3.5],False))
reg("amygdala","Amygdala",RED,"ffec8a31aa46e1f4","40 Life/Mental health/Anxiety",shape=E([23,-4,-19],[7,7,7]))
reg("hippocampus","Hippocampus",RED,"d0f94c83a5808387","50 Knowledge/Memory",shape=E([27,-22,-12],[6,19,5],True,[0.25,0,0]))
reg("bg","Basal ganglia (striatum and pallidum)",ORG,"2b2aa97050674312","50 Knowledge/Habits",
    shape=dict(type="multi",parts=[E([24,2,0],[7,13,10]),E([13,12,9],[4.5,12,6],True,[0,0,0]),E([17,-2,-1],[4,6,6])]))
reg("nacc","Nucleus accumbens (ventral striatum)",ORG,"e36b693593e8b60c","50 Knowledge/Dopamine",shape=E([10,11,-8],[5,5,4.5]))
reg("vta","Ventral tegmental area (VTA)",ORG,"acdfc47ea6033294","50 Knowledge/Dopamine",shape=E([0,-17,-15],[4,3.5,3],False))
reg("sn","Substantia nigra",ORG,"cce14d87fa176afc","50 Knowledge/Dopamine",shape=E([11,-16,-12],[5,8,3]))
reg("habenula","Habenula",RED,"fd97cf4cf3058345","50 Knowledge/Reward-Prediction Error",shape=E([3.5,-25,3],[3,3,3]))
reg("pag","Periaqueductal gray (PAG)",RED,"541a931ea9c38c54","50 Knowledge/Stress",shape=E([0,-33,-9],[4,4,4.5],False))
reg("brainstem","Brainstem (midbrain, pons, medulla)",GREY,"caf5e7b204ab5885","50 Knowledge/The Brain & Neuroscience",shape=E([0,-28,-42],[11,12,26],False,[0.2,0,0]))
reg("lc","Locus coeruleus",GREY,"58360d752de2421c","50 Knowledge/Stress",shape=E([5,-37,-26],[2.6,2.6,5],True))
reg("raphe","Raphe nuclei",GREY,"be76698c95c3f9ea","50 Knowledge/Depression",shape=E([0,-30,-26],[2.2,3,15],False))
reg("cerebellum","Cerebellum",GREY,"ea28bba30e1c0689","50 Knowledge/The Brain & Neuroscience",shape=E([0,-68,-33],[46,34,21],False))
reg("callosum","Corpus callosum",GREY,"6eec4e18c0bca3fd","50 Knowledge/The Brain & Neuroscience",
    shape=dict(type="tube",pts=[[0,32,0],[0,26,13],[0,10,24],[0,-8,26],[0,-26,22],[0,-38,9]],radius=3.2))
SMALL={'pineal','basal_forebrain','lc','raphe','pag','vta','sn','habenula','nacc','pituitary','hypothalamus'}
for r in R:
    r['small']=r['id'] in SMALL
    r['alpha']=0.5 if r['id']=='brainstem' else 1
NOTE={'amygdala':'50 Knowledge/Amygdala','hippocampus':'50 Knowledge/Hippocampus','insula':'50 Knowledge/Insula','bg':'50 Knowledge/Basal ganglia','nacc':'50 Knowledge/Nucleus accumbens','vta':'50 Knowledge/Ventral tegmental area','thalamus':'50 Knowledge/Thalamus','pituitary':'50 Knowledge/Pituitary gland','lc':'50 Knowledge/Locus coeruleus','raphe':'50 Knowledge/Serotonin','pineal':'60 Sources/Readwise/Merged from 50 Knowledge (10 Dec 2026)/Melatonine' if False else '50 Knowledge/Melatonine','basal_forebrain':None}
for r in R:
    if NOTE.get(r['id']): r['note']=NOTE[r['id']]
OWN={'dlpfc','vmpfc','ofc','acc','hypothalamus','amygdala','hippocampus','insula','bg','nacc','vta','thalamus','pituitary','lc','raphe','pineal'}
for r in R: r['own']=r['id'] in OWN
reg("pineal","Pineal gland",GREY,"a35e3b2a467688fe","50 Knowledge/Melatonine",shape=E([0,-33,4],[3.5,3.5,3.5],False))
reg("basal_forebrain","Basal forebrain (nucleus basalis)",GREY,"480fe4bbf2692914",None,shape=E([12,4,-9],[6,5,3.5]))
for r in R:
    if r['blurb'] and not r['card']: r['extra']=[USE_LOBE] if r['kind']==BLUE else []
GROUPS=[dict(id="pfc",name="Prefrontal cortex (PFC)",members=["dlpfc","vmpfc","ofc"],card=use("a7a9f461f27cef25"),note="50 Knowledge/Prefrontal Cortex")]
cardreg={"a35e3b2a467688fe":"pineal","480fe4bbf2692914":"basal_forebrain","4766821ed411affb":"dlpfc","536240ca50745d77":"vmpfc","caf5a98738b98df8":"ofc","9c7ac1ca04ddeeab":"acc","c98504418f08ce99":"insula","ffec8a31aa46e1f4":"amygdala","d0f94c83a5808387":"hippocampus","afd76bd08258c665":"hypothalamus","1bf39f542b9bd6fc":"pituitary","541a931ea9c38c54":"pag","fd97cf4cf3058345":"habenula","acdfc47ea6033294":"vta","cce14d87fa176afc":"sn","e36b693593e8b60c":"nacc","2b2aa97050674312":"bg","df9fcb6fe7d5e075":"thalamus","caf5e7b204ab5885":"brainstem","58360d752de2421c":"lc","be76698c95c3f9ea":"raphe","ea28bba30e1c0689":"cerebellum","a7a9f461f27cef25":"pfc"}
LINKS=[dict(a="hypothalamus",b="pineal",label="SCN → pineal (night signal)")]
for e in d['edges']:
    a,b=cardreg.get(e['fromNode']),cardreg.get(e['toNode'])
    if a and b: LINKS.append(dict(a=a,b=b,label=e.get('label','')))
# systems: networks, chemicals, circuits, life topics
SY=[]
def sysm(id,name,kind,cards,members,links,color):
    SY.append(dict(id=id,name=name,kind=kind,cards=[use(c) for c in cards],members=members,links=links,color=color))
sysm("dmn","Default mode network","network",["a4bfed4ed0ca1a5d","8b231435dc7dfd70"],["vmpfc","pcc","angular","hippocampus"],
     [["vmpfc","pcc",""],["pcc","angular",""],["pcc","hippocampus",""],["vmpfc","hippocampus",""]],"#a06bff")
sysm("salience","Salience network","network",["143abba905c0f728","8b231435dc7dfd70"],["insula","acc","amygdala","vta","thalamus"],
     [["insula","acc","core"],["insula","amygdala",""],["acc","amygdala",""],["insula","thalamus",""],["acc","vta",""]],"#a06bff")
sysm("cen","Central executive network","network",["085755ae8143ab91","8b231435dc7dfd70"],["dlpfc","parietal"],[["dlpfc","parietal","frontoparietal"]],"#a06bff")
sysm("dopamine","Dopamine pathways","chemical",["b23391ada96aff86","8200119ff72d90c0"],["vta","sn","nacc","bg","pfc","habenula"],
     [["vta","nacc","mesolimbic (wanting)"],["vta","pfc","mesocortical (effort, focus)"],["sn","bg","nigrostriatal (movement, habits)"],["habenula","vta","brake: worse than expected"]],"#ff9a3c")
sysm("serotonin","Serotonin","chemical",["3624afb346b778b5"],["raphe","pfc","amygdala","hippocampus","bg","hypothalamus"],
     [["raphe","pfc","serotonin"],["raphe","amygdala",""],["raphe","hippocampus",""],["raphe","bg",""],["raphe","hypothalamus",""]],"#3fc57a")
sysm("noradrenaline","Noradrenaline","chemical",["48a61a51937e57d7"],["lc","pfc","amygdala","hippocampus","thalamus"],
     [["lc","pfc","noradrenaline"],["lc","amygdala",""],["lc","hippocampus",""],["lc","thalamus",""]],"#3fc57a")
sysm("stress","Stress: HPA axis","circuit",["108589d0ff7a1ba2","ff1151d865b9a3ff"],["amygdala","hypothalamus","pituitary","hippocampus","pag","lc","brainstem"],
     [["amygdala","hypothalamus","threat"],["hypothalamus","pituitary","CRH"],["hippocampus","hypothalamus","switch off"],["amygdala","pag","freeze/flight"],["amygdala","lc","alarm"]],"#ff5c5c")
sysm("emoreg","Emotion regulation circuit","circuit",["e1023c615131a324","3afddaef179ba660"],["vmpfc","dlpfc","amygdala","insula","brainstem"],
     [["vmpfc","amygdala","safe now"],["dlpfc","amygdala","reappraisal"],["amygdala","insula",""],["amygdala","brainstem","bottom-up alarm"]],"#ff5c5c")
sysm("sleep","Sleep-wake circuits","circuit",["b806a698b89c3e80","e1a4af7398fc5898","a35e3b2a467688fe"],["hypothalamus","pineal","thalamus","brainstem","raphe","lc"],
     [["hypothalamus","pineal","SCN → pineal"],["hypothalamus","brainstem","flip-flop switch"],["brainstem","thalamus","arousal"],["hypothalamus","thalamus",""]],"#6bb6ff")
sysm("vagus","Vagus nerve and gut-brain","circuit",["2be478bdc67c284b"],["brainstem","hypothalamus","amygdala","insula"],
     [["brainstem","hypothalamus","body to brain"],["brainstem","amygdala",""],["brainstem","insula",""]],"#6bb6ff")
sysm("habit","Habit formation loop","life",["fc7cec807907b0ab","75dedd23b612b86b","0e1795f2d4a7f1f5"],["pfc","bg","nacc","vta"],
     [["vta","nacc","teaches wanting"],["pfc","bg","goal-directed"],["bg","thalamus","habit loop"]],"#ffd24a")
sysm("procrast","Procrastination 🔸","life",["94da5545d5f40ccf"],["insula","amygdala","bg","pfc"],
     [["insula","amygdala","unpleasant feeling"],["amygdala","bg","relief reinforces avoiding"]],"#ffd24a")
sysm("outreach","Outreach fear 🔸","life",["64a6bebbb7ed0724"],["amygdala","vmpfc","acc","insula"],
     [["amygdala","insula","threat flagged"],["vmpfc","amygdala","extinction learning"]],"#ffd24a")
sysm("anxiety","Anxiety","life",["47ce711c82621bbc"],["amygdala","vmpfc","lc","insula"],
     [["vmpfc","amygdala","weak calming"],["lc","amygdala","arousal"],["insula","amygdala","body signals read as danger"]],"#ffd24a")
sysm("easyrewards","Phone, easy rewards and drive 🔸","life",["d4b2d7175dafa00d","903ba656f578bbdc"],["nacc","vta","pfc"],
     [["vta","nacc","cue-driven wanting"],["pfc","nacc","slow control"]],"#ffd24a")
sysm("meditation","Meditation","life",["3b83e0a9773f0565"],["dlpfc","insula","acc","pcc","parietal"],
     [["dlpfc","insula","attention"],["insula","pcc","noticing drift"]],"#ffd24a")
sysm("memory","Sleep and memory","life",["47582cd878400cc3","9dfabf3284343f58"],["hippocampus","thalamus","pfc","amygdala"],
     [["hippocampus","pfc","replay in deep sleep"],["hippocampus","amygdala","context"]],"#ffd24a")

sysm("attention","Attention networks","network",["0d209c659733d4fd"],["parietal","motor","angular","broca","insula"],
     [["parietal","motor","dorsal (top-down): frontal eye fields + intraparietal sulcus (approximate)"],["angular","broca","ventral (bottom-up): right temporoparietal junction + ventral frontal cortex (approximate)"],["insula","angular","interrupts you"]],"#a06bff")
sysm("reading","Reading and dyslexia","network",["dd1a17961e96a609"],["fusiform","auditory","angular","broca","dlpfc"],
     [["fusiform","auditory","visual word form to sound"],["auditory","angular",""],["angular","broca","left hemisphere reading loop"]],"#a06bff")
sysm("acetylcholine","Acetylcholine","chemical",["480fe4bbf2692914"],["basal_forebrain","hippocampus","pfc","brainstem"],
     [["basal_forebrain","pfc","attention"],["basal_forebrain","hippocampus","encoding memories"],["brainstem","thalamus","arousal, REM"]],"#3fc57a")
sysm("endorphins","Endorphins, the body's opioids","chemical",["e1b71016ae36091c"],["pag","hypothalamus","pituitary","nacc","amygdala"],
     [["pag","hypothalamus","pain relief"],["hypothalamus","pituitary","β-endorphin"],["nacc","pag","liking"]],"#3fc57a")
sysm("oxytocin","Oxytocin","chemical",["3161f9ba9b8726c2"],["hypothalamus","pituitary","amygdala","nacc"],
     [["hypothalamus","pituitary","made here, released there"],["hypothalamus","amygdala","social cues"],["hypothalamus","nacc","bonding"]],"#3fc57a")
sysm("endocannabinoid","Endocannabinoids (and THC)","chemical",["4a954649a826c8d6","1676b46b78d91a99"],["hippocampus","amygdala","bg","cerebellum","pfc"],
     [["hippocampus","pfc","CB1 receptors, turn down input"],["amygdala","hippocampus",""],["bg","cerebellum",""]],"#3fc57a")
for r in R:
    r['own']=r['id'] in OWN; r['small']=r['id'] in SMALL; r['alpha']=0.5 if r['id']=='brainstem' else 1
out=dict(cards=CARDS,regions=R,groups=GROUPS,links=LINKS,systems=SY,
  legend=[("blue","Cortex"),("red","Emotion, threat, body state"),("orange","Reward, motivation, action"),("grey","Relays, rhythm, brainstem")],
  canvas="70 Maps/Canvas/Brain and neuroscience map.canvas")
json.dump(out,open("data/brain-regions.json","w"),ensure_ascii=False,indent=0)
import os;print(os.path.getsize("data/brain-regions.json"),len(R),len(LINKS),len(SY))
# note path check
paths=set()
for c in CARDS.values():
    for m in re.findall(r"\[\[([^\]|]+)",c['text']): paths.add(m)
for r in R:
    if r['note']: paths.add(r['note'])
for g in GROUPS: paths.add(g['note'])
open("data/paths.txt","w").write("\n".join(sorted(paths)))
print(len(paths))
