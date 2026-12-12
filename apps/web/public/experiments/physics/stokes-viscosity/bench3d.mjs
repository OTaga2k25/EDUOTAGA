// Optional WebGL perspective. Numerical state is supplied by the DOM-free model.
export async function createBench(host){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0x172f37);host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.01,30);
 scene.add(new T.HemisphereLight(0xe9faff,0x66513a,2.1));const light=new T.DirectionalLight(0xffe6b3,2.5);light.position.set(2,4,2);scene.add(light);
 const metal=new T.MeshStandardMaterial({color:0x839aa5,metalness:.65,roughness:.28}),wood=new T.MeshStandardMaterial({color:0x83654b,roughness:.8});
 function mesh(geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);scene.add(o);return o;}
 const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 const cylinder=(r,h,m,x,y,z,open=false)=>mesh(new T.CylinderGeometry(r,r,h,48,1,open),m,x,y,z);
 // 1 unit = 1 metre. Apparatus drawn with actual tube diameter; ball is magnified.
 box(.44,.04,.32,wood,0,-.035,0);box(.15,.02,.15,metal,-.14,0,0);cylinder(.006,1.25,metal,-.14,.625,0);
 for(const y of [.26,1.04]){box(.12,.012,.014,metal,-.08,y,0);mesh(new T.TorusGeometry(.045,.004,8,48),metal,0,y,0).rotation.x=Math.PI/2;}
 const liquid=new T.MeshStandardMaterial({color:0xc99b45,transparent:true,opacity:.28,roughness:.2,depthWrite:false,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:0xc6eaff,transparent:true,opacity:.24,roughness:.15,metalness:0,depthWrite:false,side:T.DoubleSide});
 cylinder(.039,1.20,liquid,0,.61,0).renderOrder=3;cylinder(.04,1.23,glass,0,.625,0,true).renderOrder=4;
 for(const y of [.02,1.235])mesh(new T.TorusGeometry(.04,.0015,8,48),metal,0,y,0).rotation.x=Math.PI/2;
 const band=new T.MeshBasicMaterial({color:0xffd87b});for(const z of [.4,.65,.9])mesh(new T.TorusGeometry(.043,.0017,8,48),band,0,1.21-z,0).rotation.x=Math.PI/2;
 const ruler=new T.MeshStandardMaterial({color:0xf2d9a0});box(.033,1.2,.007,ruler,.09,.61,0);
 for(let i=0;i<=120;i+=5)box(i%20===0?.022:.011,.0015,.001,metal,.08,1.21-i/100,.004);
 const ball=mesh(new T.SphereGeometry(.007,24,16),new T.MeshStandardMaterial({color:0x97afbd,metalness:.8,roughness:.19}),0,1.21,0);ball.renderOrder=2;
 camera.position.set(1.14,.88,2.3);camera.lookAt(0,.63,0);
 const render=()=>{if(!host.hidden)renderer.render(scene,camera);};function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render();}
 const ro=new ResizeObserver(resize);ro.observe(host);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.hidden=true;document.getElementById('renderNote').textContent='WebGL lost; front view remains available.';});
 return {resize,update(z,d){ball.position.y=1.21-z;ball.scale.setScalar(.7+d*.22);render();}};
}
