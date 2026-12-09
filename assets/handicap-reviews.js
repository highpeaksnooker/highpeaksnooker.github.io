// Public review history uses recorded review boundaries, never projected changes.
export function handicapReviewTable(players, history, reviews, trancheEnds = [5,10,15]) {
 const completed = new Set(reviews.map(review=>review.end_round));
 const columns = trancheEnds.map((end,index)=>({end,index:index+1,complete:completed.has(end)}));
 const rows = players.filter(player=>player.active).map(player=>{
  const entries=history.filter(entry=>entry.player_id===player.id).sort((a,b)=>a.effective_round-b.effective_round);
  let previous=player.initial_hcp;
  const cells=columns.map(column=>{
   const record=column.complete ? entries.find(entry=>entry.effective_round===column.end+1) : null;
   const cell={value:record?.handicap ?? null,changed:Boolean(record && record.handicap!==previous),reason:record?.reason || ''};
   if(record)previous=record.handicap;
   return cell;
  });
  return {...player,cells,current:player.current_hcp ?? entries.at(-1)?.handicap ?? player.initial_hcp};
 }).sort((a,b)=>a.name.localeCompare(b.name));
 return {columns,rows};
}
