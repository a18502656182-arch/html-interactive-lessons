import * as T from 'three'
import assert from 'node:assert/strict'
import {makeMic} from '../scenes/mic.js'
import * as M from '../lesson/model.js'
import {STATE} from '../lesson/content.js'
const cam=new T.PerspectiveCamera()
cam.position.z=30
const G={env:{room:null},tx:{ash:new T.Texture(),ashn:new T.Texture()}}
for(const name of ['burn','fes','water','acid','bleach','h2s','cat']){
 const scene=makeMic(name,G)
 for(const mode of [1,2,3]){
  let first
  for(const i of [0,4,10,25,50,76,90,100,50,0]){
   const u=i/100
   const s={...STATE,lit:u,o2:.21+.79*u,metal:mode===1?'Fe':'Cu',heat:u,rise:u,hours:u*8,dye:u,mixs:u,ratio:mode,prog:u,cat:mode===1?0:1}
   scene.update(0,3,s,cam)
   const k=tag=>scene.picks().filter(m=>m.k===tag).length
   const atoms=scene.S.children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===180)
   for(let j=0;j<atoms.count*16;j++)assert.ok(Number.isFinite(atoms.instanceMatrix.array[j]))
   first??=atoms.count
   assert.equal(atoms.count,first)
   if(name==='burn'){assert.equal(k('SO3'),0);assert.equal(k('SO2'),Math.round(s.lit*(6+10*M.flame(s.o2).k)))}
   if(name==='cat')assert.equal(k('SO3'),Math.round(M.equil(u,s.cat).so3))
   if(name==='acid')assert.equal(k('H2SO4'),Math.round(10*M.oxid(s.hours)))
   if(name==='h2s'&&(i===0||i===100)){
    const m=M.mixS(u,mode)
    assert.deepEqual([k('SO2'),k('H2S'),k('S'),k('H2O')],[m.so2,m.h2s,m.s,m.h2o])
   }
  }
 }
 console.log(name,'通过')
}
