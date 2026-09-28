import assert from 'node:assert/strict';
export async function verifyMilestone({request,db,owner,learner,moduleUser}){
 const api='/api/v1/milestones',id='python-milestone-7',projects='/api/v1/projects',post=v=>request(api,'POST',v,moduleUser);
 assert.equal((await request(api,'GET',undefined,{})).status,401);
 assert.equal((await request(api,'GET',undefined,learner)).data.ready,false);
 assert.equal((await request(api,'POST',{action:'draft',code:'draft',revision:0},learner)).status,403);
 assert.equal((await request(api,'POST',{action:'draft',code:'draft',revision:0},moduleUser,'https://evil.test')).status,403);
 assert.equal((await request(api,'GET',undefined,moduleUser)).data.ready,true);
 const first=await request(projects+'?module='+id,'GET',undefined,moduleUser);assert.equal(first.data.canEdit,true);assert.equal(first.data.canSubmit,false);assert.match(first.data.title,/expense tracker/);
 assert.equal((await post({action:'check',code:'bad',revision:0,results:[]})).status,422);
 const results=[true,false,true,false,false,false,true,false,true,false,true].map(x=>({actual:x?'True':'False',passed:true,error:null,issues:[]}));
 assert.equal((await post({action:'draft',code:'# newest',revision:0})).status,200);
 assert.equal((await post({action:'check',code:'# stale',revision:0,results})).status,409);
 const pass={action:'check',code:'# tested code',revision:1,results};const saved=await post(pass);assert.equal(saved.status,200);assert.ok(saved.data.passedAt);
 assert.equal((await post(pass)).data.passedAt,saved.data.passedAt);
 assert.equal((await request(api,'GET',undefined,learner)).data.passedAt,null);
 const content={code:'print("Expense tracker")',repository:'',readme:'Run python tracker.py. Data is kept in memory.',tests:'Empty, invalid, duplicate, exact and overspent cases were tried.',reflection:'I used the course notes and can explain my code.'};
 const draft=await request(projects,'POST',{action:'draft',moduleId:id,revision:0,content},moduleUser);assert.equal(draft.status,200);assert.equal(draft.data.canSubmit,true);
 const submissionId=crypto.randomUUID();const sub=await request(projects,'POST',{action:'submit',moduleId:id,revision:draft.data.draft.revision,id:submissionId,confirmOwnWork:true},moduleUser);assert.equal(sub.status,201);
 const row=sub.data.submissions[0];assert.equal(row.rubric.length,7);
 assert.equal((await request(projects,'POST',{action:'review',id:submissionId,reviewId:crypto.randomUUID(),status:'approved',feedback:'All evidence checked against the milestone rubric.',checks:row.rubric.map(()=>true)},owner)).status,200);
 assert.equal((await request(api,'GET',undefined,moduleUser)).data.projectApproved,true);
 assert.equal((await request(api,'GET',undefined,learner)).data.projectApproved,false);
 console.log('Milestone API checks passed: seven-module preparation, account isolation, saved challenge conflicts/retries, project submission gate, dedicated rubric and owner approval.');
}
