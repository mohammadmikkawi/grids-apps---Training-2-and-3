import AsyncStorage from '@react-native-async-storage/async-storage';
import {parseState, type State} from '../domain/quality';
const KEY = 'releasetrack:v1';
export const initialState: State = {
  version:1,
  issues:[
    {id:'demo-1',title:'Login shows no error on invalid input',description:'Display a clear validation message before submission.',severity:'High',status:'Open',createdAt:'2026-12-07'},
    {id:'demo-2',title:'Empty list needs placeholder',description:'Show an empty state when filter has no matching results.',severity:'Low',status:'Resolved',createdAt:'2026-12-07'},
  ],
  checks:[
    {id:'unit',label:'Core unit tests pass',done:false},
    {id:'smoke',label:'Smoke test on target device',done:false},
    {id:'security',label:'Security and permission review',done:false},
    {id:'build',label:'Preview build verified',done:false},
  ],
};
export async function loadState():Promise<State> {
  const raw=await AsyncStorage.getItem(KEY);
  return raw===null ? initialState : parseState(raw);
}
export async function saveState(state:State):Promise<void>{
  await AsyncStorage.setItem(KEY,JSON.stringify(state));
}
