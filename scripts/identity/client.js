export const isSupabaseConfigured = true;
let listener;
let current;
const session = id => id ? {user:{id}} : null;
window.switchIdentity = id => {current=session(id);listener(id ? "SIGNED_IN" : "SIGNED_OUT",current)};
export const supabase = {
  functions:{invoke:(_,options)=>new Promise(resolve=>{
    window.tutorSignal=options.signal;
    window.reply=()=>resolve({data:{reply:"late private response"}});
    window.fail=()=>resolve({error:new Error("private upstream diagnostic")});
  })},
  auth:{
    getUser:async()=>({data:current}),
    getSession:()=>new Promise(resolve=>{
      window.deliverOldSnapshot=()=>resolve({data:{session:session("old")}});
    }),
    onAuthStateChange:callback=>{
      listener=callback;
      window.authReady=true;
      return {data:{subscription:{unsubscribe(){listener=null}}}};
    }
  },
  from:()=>({select:()=>({eq:(_,id)=>({maybeSingle:async()=>({
    data:id==="alice"?{username:"alice",display_name:"Alice",bio:"private-profile"}:null
  })})})}),
  rpc:(name,args)=>new Promise(resolve=>{
    if(name==="get_my_onboarding_state"){resolve({data:null});return;}
    if(name==="manage_reviews"){
      resolve({data:{instructors:[{key:"staff",label:"Instructor A"}],
        learners:[{key:"student",label:"Learner B",pending:0,assigned:args.instructor_key}]}});
      return;
    }
    if(name==="support_desk"){
      const mine=args.action_name==="open"?[{
        id:"fixture-id",opened_at:"2026-12-12",description:args.message_body,category:args.kind
      }]:[];
      resolve({data:{mine,staff:false,online:true,queue:[]}});
      return;
    }
    window.finishReview=()=>resolve({data:{assigned:true,items:[{
      id:"synthetic",track:0,report:"private-review",mine:true,submitted:"2026-12-12",scores:null
    }]}});
  })
};
