import React,{useEffect,useMemo,useState,useRef} from 'react';
import {ActivityIndicator,FlatList,KeyboardAvoidingView,Platform,Pressable,SafeAreaView,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {createIssue,filterIssues,getReadiness,nextStatus,SEVERITIES,validateIssue,type Issue,type Severity,type State,type Status} from './src/domain/quality';
import {initialState,loadState,saveState} from './src/data/repository';

const ink='#16253b', muted='#63758b', accent='#176b66', paper='#f3f6f8';
const colors:Record<Severity,string>={Low:'#426e78',Medium:'#a16a17',High:'#b84e2f',Critical:'#a52a40'};
function Button({label,onPress,secondary=false}:{label:string;onPress:()=>void;secondary?:boolean}){
  return <Pressable accessibilityRole="button" onPress={onPress} style={[s.button,secondary&&s.secondary]}><Text style={[s.buttonText,secondary&&s.secondaryText]}>{label}</Text></Pressable>;
}
function IssueRow({item,onAdvance}:{item:Issue;onAdvance:()=>void}){
  return <View style={s.card}><View style={s.row}><Text style={[s.tag,{color:colors[item.severity]}]}>{item.severity.toUpperCase()}</Text><Text style={s.muted}>{item.status}</Text></View>
    <Text style={s.issueTitle}>{item.title}</Text><Text style={s.muted}>{item.description}</Text>
    <View style={s.actionRow}><Button secondary label={item.status==='Resolved'?'Reopen':item.status==='Open'?'Start work':'Resolve'} onPress={onAdvance}/></View></View>;
}
export default function App(){
  const [state,setState]=useState<State>(initialState);
  const [loaded,setLoaded]=useState(false);
  const [storageError,setStorageError]=useState('');
  const [tab,setTab]=useState<'issues'|'checklist'|'new'>('issues');
  const [filter,setFilter]=useState<Status|'All'>('All');
  const [search,setSearch]=useState('');
  const [title,setTitle]=useState('');
  const [description,setDescription]=useState('');
  const [severity,setSeverity]=useState<Severity>('Medium');
  const [error,setError]=useState('');
  const queue=useRef(Promise.resolve());
  const skipSave=useRef(true);
  const retryLoad=()=>{setLoaded(false);setStorageError('');loadState().then(data=>{skipSave.current=true;setState(data);setLoaded(true)}).catch(()=>setStorageError('Saved data could not be loaded. Retry before editing.'));};
  useEffect(()=>{retryLoad()},[]);
  useEffect(()=>{
    if(!loaded)return;
    if(skipSave.current){skipSave.current=false;return;}
    queue.current=queue.current.catch(()=>{}).then(()=>saveState(state)).then(()=>setStorageError('')).catch(()=>setStorageError('Could not save changes. Retry using Save again.'));
  },[state,loaded]);
  const stats=useMemo(()=>getReadiness(state.issues,state.checks),[state]);
  const issues=useMemo(()=>filterIssues(state.issues,filter,search),[state.issues,filter,search]);
  const add=()=>{
    const problem=validateIssue(title,severity,description);
    if(problem){setError(problem);return;}
    const item=createIssue(title,severity,description,Date.now()+'-'+Math.random().toString(36).slice(2),new Date().toISOString());
    setState(prev=>({...prev,issues:[item,...prev.issues]}));setTitle('');setDescription('');setError('');setSeverity('Medium');setFilter('All');setSearch('');setTab('issues');
  };
  const advance=(id:string)=>setState(prev=>({...prev,issues:prev.issues.map(i=>i.id===id?{...i,status:nextStatus(i.status)}:i)}));
  const toggle=(id:string)=>setState(prev=>({...prev,checks:prev.checks.map(c=>c.id===id?{...c,done:!c.done}:c)}));
  return <SafeAreaView style={s.safe}><KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={s.shell}>
    <View style={s.header}><View><Text style={s.eyebrow}>QUALITY ASSURANCE</Text><Text style={s.logo}>ReleaseTrack</Text></View><View style={s.version}><Text style={s.versionText}>v1.0</Text></View></View>
    {!loaded?<View style={s.center}>{storageError?<><Text style={s.error}>{storageError}</Text><Button label="Retry load" onPress={retryLoad}/></>:<ActivityIndicator color={accent}/>}</View>:<>
      {storageError!==''&&<View style={s.warning}><Text style={s.error}>{storageError}</Text><Button secondary label="Save again" onPress={()=>setState(prev=>({...prev}))}/></View>}
      <View style={s.hero}><View style={s.row}><Text style={s.heroLabel}>Release readiness</Text><Text style={s.heroStatus}>{stats.ready?'READY':'NOT READY'}</Text></View>
      <Text style={s.heroNumber}>{stats.passed}/{stats.totalChecks} checks</Text><View style={s.track}><View style={[s.progress,{width:((stats.totalChecks?stats.passed/stats.totalChecks:0)*100)+'%'} as any]}/></View>
      <Text style={s.heroLabel}>{stats.open} active issues · {stats.blockers} release blockers</Text></View>
      <View style={s.tabs}>{(['issues','checklist','new'] as const).map(t=><Pressable accessibilityRole="tab" accessibilityState={{selected:tab===t}} key={t} onPress={()=>setTab(t)} style={[s.tab,tab===t&&s.selected]}><Text style={[s.tabText,tab===t&&s.selectedText]}>{t==='issues'?'Issues':t==='checklist'?'Checklist':'+ New issue'}</Text></Pressable>)}</View>
      {tab==='issues'?<View style={[s.content,{flex:1}]}><TextInput accessibilityLabel="Search issues" style={s.input} placeholder="Search issues..." placeholderTextColor={muted} value={search} onChangeText={setSearch}/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filters} contentContainerStyle={s.filterItems}>{(['All','Open','In progress','Resolved'] as const).map(f=><Pressable key={f} onPress={()=>setFilter(f)} style={[s.pill,filter===f&&s.activePill]}><Text style={filter===f?s.activePillText:s.pillText}>{f}</Text></Pressable>)}</ScrollView>
        <FlatList data={issues} keyExtractor={i=>i.id} renderItem={({item})=><IssueRow item={item} onAdvance={()=>advance(item.id)}/>} ListEmptyComponent={<Text style={s.empty}>No matching issues.</Text>} contentContainerStyle={{paddingBottom:20}}/>
      </View>:tab==='checklist'?<ScrollView contentContainerStyle={s.content}><Text style={s.sectionTitle}>Release checklist</Text><Text style={s.muted}>Mark checks only after verifying them.</Text>{state.checks.map(c=><Pressable key={c.id} accessibilityRole="checkbox" accessibilityState={{checked:c.done}} onPress={()=>toggle(c.id)} style={s.check}><View style={[s.square,c.done&&s.checked]}><Text style={{color:'white',fontWeight:'700'}}>{c.done?'✓':''}</Text></View><Text style={s.checkLabel}>{c.label}</Text></Pressable>)}</ScrollView>:
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}><Text style={s.sectionTitle}>Report a defect</Text><Text style={s.label}>Title</Text><TextInput accessibilityLabel="Title" style={s.input} value={title} onChangeText={setTitle} maxLength={80} placeholder="Short issue summary" placeholderTextColor={muted}/>
      <Text style={s.label}>Severity</Text><View style={s.filterItems}>{SEVERITIES.map(level=><Pressable key={level} onPress={()=>setSeverity(level)} style={[s.pill,severity===level&&s.activePill]}><Text style={severity===level?s.activePillText:s.pillText}>{level}</Text></Pressable>)}</View>
      <Text style={s.label}>Description</Text><TextInput accessibilityLabel="Description" style={[s.input,s.multiline]} value={description} onChangeText={setDescription} placeholder="Steps and expected behavior" placeholderTextColor={muted} multiline maxLength={500}/>
      {error!==''&&<Text accessibilityRole="alert" style={s.error}>{error}</Text>}<Button label="Create issue" onPress={add}/></ScrollView>}
    </>}
  </KeyboardAvoidingView></SafeAreaView>;
}
const s=StyleSheet.create({
  safe:{flex:1,backgroundColor:paper},shell:{flex:1,width:'100%',maxWidth:720,alignSelf:'center',paddingHorizontal:20,paddingTop:18},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:20},eyebrow:{fontSize:11,letterSpacing:1.5,color:accent,fontWeight:'700'},logo:{fontSize:30,fontWeight:'800',color:ink},version:{padding:9,borderRadius:12,backgroundColor:'#e4ecec'},versionText:{fontWeight:'700',color:accent},hero:{backgroundColor:'#143c42',borderRadius:20,padding:20,gap:12},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},heroLabel:{color:'#d1e4e1',fontSize:13},heroStatus:{color:'#b8f0d7',fontSize:11,fontWeight:'800'},heroNumber:{color:'white',fontWeight:'800',fontSize:28},track:{height:8,backgroundColor:'#376168',borderRadius:8,overflow:'hidden'},progress:{height:8,backgroundColor:'#a8e5ca',borderRadius:8},tabs:{flexDirection:'row',marginTop:18,marginBottom:15,gap:5},tab:{flex:1,paddingVertical:12,borderRadius:12,alignItems:'center'},selected:{backgroundColor:'#dfedea'},tabText:{fontWeight:'600',color:muted},selectedText:{color:accent,fontWeight:'800'},content:{flexGrow:1,paddingBottom:20,gap:10},input:{backgroundColor:'white',padding:13,borderRadius:12,borderWidth:1,borderColor:'#d9e0e5',color:ink,fontSize:15},filters:{flexGrow:0,marginBottom:4},filterItems:{flexDirection:'row',gap:6,alignItems:'center',flexWrap:'wrap'},pill:{paddingHorizontal:10,paddingVertical:8,borderRadius:20,backgroundColor:'#e7ecf0'},activePill:{backgroundColor:accent},pillText:{color:ink,fontSize:12},activePillText:{color:'white',fontSize:12,fontWeight:'700'},card:{backgroundColor:'white',borderRadius:15,padding:16,marginBottom:10,gap:8,borderWidth:1,borderColor:'#e1e8eb'},tag:{fontSize:11,fontWeight:'800'},muted:{color:muted,fontSize:13,lineHeight:19},issueTitle:{fontWeight:'700',fontSize:17,color:ink},actionRow:{alignItems:'flex-start',marginTop:5},button:{backgroundColor:accent,paddingHorizontal:16,paddingVertical:12,borderRadius:10,alignItems:'center'},buttonText:{color:'white',fontWeight:'700'},secondary:{backgroundColor:'#e4f0ed'},secondaryText:{color:accent},sectionTitle:{fontSize:22,fontWeight:'800',color:ink},check:{flexDirection:'row',gap:12,alignItems:'center',padding:16,backgroundColor:'white',borderRadius:12},square:{height:23,width:23,borderRadius:5,borderWidth:1,borderColor:accent,alignItems:'center',justifyContent:'center'},checked:{backgroundColor:accent},checkLabel:{flex:1,color:ink,fontSize:15},label:{color:ink,fontWeight:'700',marginTop:5},multiline:{minHeight:100,textAlignVertical:'top'},error:{color:'#a52a40',fontSize:14},warning:{gap:5,padding:8},center:{flex:1,alignItems:'center',justifyContent:'center',gap:12},empty:{padding:25,textAlign:'center',color:muted}
});
