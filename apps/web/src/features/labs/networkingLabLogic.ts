export type DnsRecord = { hostname:string; type:"A"|"CNAME"; value:string; ttl:number };
export type DnsLookupResult = { hostname:string; records:DnsRecord[]; explanation:string; found:boolean };
export type HttpResponse = { status:number; statusText:string; contentType:string; body:string; explanation:string };
export type PacketStep = { number:number; layer:string; source:string; destination:string; protocol:string; explanation:string };

const records:DnsRecord[]=[
 {hostname:"portal.cyberlab.test",type:"A",value:"192.0.2.80",ttl:300},
 {hostname:"api.cyberlab.test",type:"CNAME",value:"edge.cyberlab.test",ttl:300},
 {hostname:"edge.cyberlab.test",type:"A",value:"192.0.2.81",ttl:300},
 {hostname:"learn.cyberlab.test",type:"A",value:"192.0.2.82",ttl:300},
 {hostname:"mail.cyberlab.test",type:"A",value:"192.0.2.25",ttl:600},
];

export function lookupTrainingDns(hostname:string):DnsLookupResult{
 const normalized=hostname.trim().toLowerCase().replace(/\.$/,"");
 const record=records.find(item=>item.hostname===normalized);
 if(!record)return {hostname:normalized,records:[],found:false,explanation:"The training DNS server has no record for this name. NXDOMAIN means the requested name does not exist in this simulated DNS zone."};
 if(record.type==="CNAME"){
  const target=records.find(item=>item.hostname===record.value);
  return {hostname:normalized,records:target?[record,target]:[record],found:true,explanation:"This name is an alias (CNAME). DNS follows the alias to its canonical hostname, which then provides the address record."};
 }
 return {hostname:normalized,records:[record],found:true,explanation:"An A record maps this hostname to an IPv4 address. Your browser can use that address to contact the destination service."};
}

const services:Record<string,{name:string;transport:"TCP"|"UDP";description:string}>={
 "22":{name:"SSH",transport:"TCP",description:"Secure remote shell access."},
 "53":{name:"DNS",transport:"UDP",description:"Usually handles standard DNS queries; DNS can also use TCP."},
 "80":{name:"HTTP",transport:"TCP",description:"Unencrypted web traffic."},
 "123":{name:"NTP",transport:"UDP",description:"Network time synchronisation."},
 "443":{name:"HTTPS",transport:"TCP",description:"HTTP protected by TLS; HTTP/3 uses QUIC over UDP."},
 "25":{name:"SMTP",transport:"TCP",description:"Mail transfer between servers."},
 "587":{name:"SMTP submission",transport:"TCP",description:"Mail submission, commonly with authenticated encryption."},
 "3389":{name:"RDP",transport:"TCP",description:"Remote Desktop Protocol."},
};
export function explainTrainingPort(rawPort:string){
 const port=rawPort.trim();
 if(!/^\d{1,5}$/.test(port)||Number(port)<1||Number(port)>65535)return {valid:false as const,port,name:"Invalid port",transport:"—",description:"Enter a port number from 1 to 65535."};
 const service=services[port];
 return {valid:true as const,port,name:service?.name??"Unassigned / application-specific",transport:service?.transport??"Depends on the application",description:service?.description??"A port identifies an application endpoint. The number alone does not prove which service is actually running."};
}

const routes:Record<string,{status:number;statusText:string;contentType:string;body:string;explanation:string}>={
 "/":{status:200,statusText:"OK",contentType:"text/html",body:"Welcome to the CyberBreach training portal.",explanation:"200 OK means the server successfully handled the request."},
 "/courses":{status:200,statusText:"OK",contentType:"application/json",body:'{"courses":3,"visibility":"public"}',explanation:"The server returned a successful response containing fictional course data."},
 "/profile":{status:401,statusText:"Unauthorized",contentType:"application/json",body:'{"error":"authentication_required"}',explanation:"401 means valid authentication is missing or not accepted. The client must authenticate before accessing this resource."},
 "/admin":{status:403,statusText:"Forbidden",contentType:"application/json",body:'{"error":"insufficient_permission"}',explanation:"403 means the server understood the request but refuses access. Authentication alone does not grant authorization."},
 "/missing":{status:404,statusText:"Not Found",contentType:"application/json",body:'{"error":"route_not_found"}',explanation:"404 means the requested resource or route was not found."},
};
export function simulateTrainingHttp(method:string,path:string):HttpResponse{
 const normalizedMethod=method.toUpperCase();
 if(!["GET","HEAD"].includes(normalizedMethod))return {status:405,statusText:"Method Not Allowed",contentType:"application/json",body:'{"error":"method_not_allowed"}',explanation:"This introductory simulator only supports GET and HEAD. HTTP methods describe the intended action; a server can allow or reject each method."};
 const result=routes[path]??routes["/missing"];
 return {...result,body:normalizedMethod==="HEAD"?"":result.body};
}

export const websitePacketJourney:PacketStep[]=[
 {number:1,layer:"Application",source:"Browser",destination:"portal.cyberlab.test",protocol:"DNS query",explanation:"The browser needs an IP address for the hostname, so the device asks DNS to resolve it."},
 {number:2,layer:"Transport",source:"192.0.2.25:53000",destination:"192.0.2.53:53",protocol:"UDP",explanation:"A DNS query commonly uses UDP port 53. The source port is an ephemeral client port."},
 {number:3,layer:"Network",source:"192.0.2.25",destination:"192.0.2.80",protocol:"IP",explanation:"After resolution, IP addresses identify the client and destination across networks."},
 {number:4,layer:"Transport",source:"192.0.2.25:51514",destination:"192.0.2.80:443",protocol:"TCP",explanation:"For this example, the browser establishes a TCP connection to HTTPS port 443. QUIC/HTTP/3 is a different transport design."},
 {number:5,layer:"Application",source:"Browser",destination:"portal.cyberlab.test",protocol:"HTTPS request",explanation:"The browser sends an HTTP request protected by TLS. The hostname is still used for web hosting and certificate validation."},
 {number:6,layer:"Application",source:"192.0.2.80",destination:"Browser",protocol:"HTTP 200 response",explanation:"The server returns a response. A 200 status indicates that this request succeeded."},
];

export function isValidTrainingIpv4(value:string):boolean{
 const parts=value.trim().split(".");
 return parts.length===4&&parts.every(part=>/^\d{1,3}$/.test(part)&&Number(part)>=0&&Number(part)<=255);
}
