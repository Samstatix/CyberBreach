export const isSupabaseConfigured = true;
let listener;
const session = id => id ? {user:{id}} : null;
window.switchIdentity = id => listener(id ? "SIGNED_IN" : "SIGNED_OUT",session(id));
export const supabase = {
  auth:{
    getSession:()=>new Promise(resolve=>{
      window.deliverOldSnapshot=()=>resolve({data:{session:session("old")}});
    }),
    onAuthStateChange:callback=>{
      listener=callback;
      window.authReady=true;
      return {data:{subscription:{unsubscribe(){listener=null}}}};
    }
  },
  rpc:()=>new Promise(resolve=>{
    window.finishReview=()=>resolve({data:{assigned:true,items:[{
      id:"synthetic",track:0,report:"private-review",mine:true,submitted:"2026-12-12",scores:null
    }]}});
  })
};
