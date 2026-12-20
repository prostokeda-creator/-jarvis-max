const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const core=require('../assistant-v41.js');
function runtime(seed){
 class Element{
  constructor(){this.children=[];this.value='';this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.style={};}
  append(...e){this.children.push(...e)} replaceChildren(){this.children=[]}
  addEventListener(){} setAttribute(){} removeAttribute(){} querySelector(){return new Element()}
 }
 const state=new Map(Object.entries(seed)),elements=new Map(),storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v),removeItem:k=>state.delete(k)};
 const document={querySelector:s=>{if(!elements.has(s))elements.set(s,new Element());return elements.get(s)},querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener(){}};
 const context=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},navigator:{onLine:true},localStorage:storage,Jarvis41:core,console,setInterval(){},setTimeout,Date,Intl,Math,URL,JSON,crypto:globalThis.crypto});
 vm.runInContext(fs.readFileSync(require.resolve('../app-v4.js'),'utf8'),context);
 return {context,state,invoke:code=>vm.runInContext(code,context)};
}
const legacy={'jarvis-max-v2':JSON.stringify({finance:[{desc:'тест',amount:123}],poems:[{title:'Стих',body:'строка'}],tasks:[{text:'старая задача',done:false}]}),'jarvis-max-v4':JSON.stringify({memory:[{text:'старая память'}],workouts:[],meals:[],legal:[],events:[],shortcuts:[],history:[{role:'user',text:'старый чат'}],settings:{name:'Артём',speak:false,saveChat:true}})};
test('4.0.1 storage loads, command adds reminder, preserves prior entries and survives reload',async()=>{
 const app=runtime(legacy);await app.invoke("show('voice');command('Джарвис, напомни через 15 минут позвонить')");
 const updated=JSON.parse(app.state.get('jarvis-max-v4'));
 assert.equal(updated.reminders[0].title,'позвонить');
 assert.equal(updated.memory[0].text,'старая память');
 assert.equal(updated.history[0].text,'старый чат');
 assert.equal(app.state.get('jarvis-max-v2'),legacy['jarvis-max-v2']);
 const reopened=runtime(Object.fromEntries(app.state));
 assert.equal(reopened.invoke('reminders().length'),1);
 await reopened.invoke("command('Запомни, что тест прошёл')");
 assert.equal(JSON.parse(reopened.state.get('jarvis-max-v4')).memory.length,2);
});
test('due reminder marked once, no duplicate on next check',async()=>{
 const app=runtime(legacy);
 app.invoke("update(NEW,d=>d.reminders=[{id:'one',title:'проверка',due:new Date(Date.now()-1000).toISOString(),done:false,notified:false}]);checkReminders();checkReminders()");
 assert.equal(JSON.parse(app.state.get('jarvis-max-v4')).reminders[0].notified,true);
});
test('cloud response in history and key stays out of backup storage',async()=>{
 const app=runtime(legacy);
 app.context.Jarvis41={...core,chat:async()=>'Ответ модели'};
 await app.invoke("show('voice');aiKey='secret-test-token';update(NEW,d=>d.settings.ai={enabled:true});command('Расскажи о космосе')");
 assert.equal(JSON.parse(app.state.get('jarvis-max-v4')).history.at(-1).text,'Ответ модели');
 assert.ok(!app.state.get('jarvis-max-v4').includes('secret-test-token'));
});
