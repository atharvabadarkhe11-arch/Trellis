# Trello Clone MERN Project Structure

This project will be built step by step as a Trello-style MERN application.

## Current structure

```text
client/
  public/
  src/
    api/
    app/
    assets/
    components/
      board/
      cards/
      common/
      layout/
      lists/
      modals/
    features/
      auth/
      board/
      cards/
      lists/
      members/
      workspace/
    hooks/
    lib/
    pages/
    routes/
    store/
    styles/
    utils/

server/
  src/
    config/
    controllers/
    database/
      seeders/
    middlewares/
    models/
    modules/
      activity/
      auth/
      board/
      card/
      list/
      member/
      workspace/
    routes/
    services/
    sockets/
    utils/
    validators/
  tests/
  uploads/
```

## Build order

1. Folder structure
2. Frontend and backend app setup
3. Authentication pages and APIs
4. Workspace and board pages
5. Lists and cards
6. Drag and drop
7. Activity, members, polish, and testing

We will move one page and one feature at a time, with testing after every step.

## Current runnable step

This step includes:

1. React client setup with Vite
2. Express server setup
3. Starter page at `/`
4. Landing page at `/`
5. Login page at `/login`
6. Register page at `/register`
7. Working health check at `/api/health`
8. Working auth APIs at `/api/auth/login` and `/api/auth/register`
9. Protected workspace page at `/workspace`
10. Protected workspace API at `/api/workspace/overview`
11. Protected board page at `/boards/:boardId`
12. Protected board API at `/api/boards/:boardId`
13. Create card feature on the board page
14. Create card API at `/api/boards/:boardId/lists/:listId/cards`
15. Create list feature on the board page
16. Create list API at `/api/boards/:boardId/lists`
17. Move card feature on the board page
18. Move card API at `/api/boards/:boardId/cards/:cardId/move`
19. Edit card feature on the board page
20. Edit card API at `/api/boards/:boardId/cards/:cardId`
21. Delete card feature on the board page
22. Delete card API at `/api/boards/:boardId/cards/:cardId`
23. Edit list feature on the board page
24. Edit list API at `/api/boards/:boardId/lists/:listId`
25. Delete list feature on the board page
26. Delete list API at `/api/boards/:boardId/lists/:listId`
27. Reorder cards inside a list on the board page
28. Reorder card API at `/api/boards/:boardId/cards/:cardId/reorder`
29. Reorder lists across the board page
30. Reorder list API at `/api/boards/:boardId/lists/:listId/reorder`
31. Set card assignees from the board page
32. Save card assignees through create and edit card APIs
33. Duplicate cards from the board page
34. Duplicate card API at `/api/boards/:boardId/cards/:cardId/duplicate`
35. Filter board cards by search, assignee, priority, and due state
36. Duplicate lists from the board page
37. Duplicate list API at `/api/boards/:boardId/lists/:listId/duplicate`
38. Add members from the board page
39. Add member API at `/api/boards/:boardId/members`
40. Remove members from the board page
41. Remove member API at `/api/boards/:boardId/members/:memberId`
42. Edit board details from the board page
43. Edit board details API at `/api/boards/:boardId`
44. Add card comments from the card editor
45. Add comment API at `/api/boards/:boardId/cards/:cardId/comments`
46. Add checklist items from the card editor
47. Toggle checklist items from the card editor
48. Checklist APIs at `/api/boards/:boardId/cards/:cardId/checklist` and `/api/boards/:boardId/cards/:cardId/checklist/:itemId`
49. Remove checklist items from the card editor
50. Remove comments from the card editor
51. Edit checklist item text from the card editor
52. Checklist text update API at `/api/boards/:boardId/cards/:cardId/checklist/:itemId/text`
53. Edit comment text from the card editor
54. Comment update API at `/api/boards/:boardId/cards/:cardId/comments/:commentId`
55. Create boards from the workspace
56. Workspace board creation API at `/api/workspace/boards`
57. Delete boards from the workspace
58. Workspace board delete API at `/api/workspace/boards/:boardId`
59. Duplicate boards from the workspace
60. Workspace board duplicate API at `/api/workspace/boards/:boardId/duplicate`
61. Filter workspace boards by search and visibility
62. Edit boards from the workspace
63. Workspace board update API at `/api/workspace/boards/:boardId`
64. Star and unstar boards from the workspace
65. Workspace board star API at `/api/workspace/boards/:boardId/star`
66. Filter workspace boards by star status
67. Drag cards between lists from the board page
68. Drag cards onto other cards to reorder them inside a list
69. Drag whole lists across the board with drag and drop
70. Show live recent activity on the workspace from real board actions
71. Show live recent activity directly on each board
72. Archive cards from the board and restore them later
73. Archive whole lists from the board and restore them later
74. Archive boards from the workspace and restore them later
75. Archive the current board directly from the board page
76. Delete archived boards permanently from the workspace archive panel
77. Delete archived cards permanently from the board archive panel
78. Delete archived lists permanently from the board archive panel
79. Star and unstar the current board directly from the board page
80. Duplicate the current board directly from the board page
81. Delete the current board directly from the board page
82. Filter board cards by label from the board filters bar
83. Filter board cards by list from the board filters bar
84. Collapse and expand lists on the board page
85. Sort board cards in the current view from the board filters bar
86. Remember board filters and sorting during the current browser session
87. Show active board filters as removable chips
88. Collapse or expand all visible board lists from the filter bar
89. Sync the current board view filters and sorting into the page URL
90. Copy the current board view link from the filter bar
91. Keep collapsed board lists in the shared board view URL
92. Reset the current board view back to its default state in one click
93. Jump to quick board views for My Cards, High Priority, and Due Today
94. Keep empty board lists visible while filters are active
95. Show visible versus total card counts on each list during filtered board views
96. Show inline empty-state messages inside board lists during filtered views
97. Highlight matching search text inside board lists and cards during filtered views
98. Focus board search from the keyboard with `/` or `Ctrl+K`
99. Suggest current board terms inside the board search input
100. Save and reapply recent board searches during the current browser session
101. Clear only the current board search without resetting other filters
102. Save and reopen named board views during the current browser session
103. Rename saved board views during the current browser session
104. Duplicate saved board views during the current browser session
105. Reorder saved board views during the current browser session
106. Show compact summaries for saved board views during the current browser session
107. Clear all saved board views during the current browser session
108. Restore the last bulk-cleared saved board views during the current browser session
109. Set and auto-open a default saved board view during the current browser session
110. Show preview list and card counts for saved board views during the current browser session
111. Copy direct board links for saved board views during the current browser session
112. Export saved board views as a JSON backup during the current browser session
113. Import saved board views from a JSON backup during the current browser session
114. Prevent duplicate saved board view names by auto-adjusting them during save, rename, duplicate, and import
115. Show last-updated timestamps for saved board views during the current browser session
116. Reopen the first six saved board views with keyboard shortcuts during the current browser session
117. Cycle through saved board views one by one from the board filter area during the current browser session
118. Cycle through saved board views from the keyboard with Alt+Left and Alt+Right during the current browser session
119. Show when the current board view has changed from the last applied saved view during the current browser session
120. Update the last applied saved board view directly from the modified-view banner during the current browser session
121. Save a modified saved board view as a new board view directly from the modified-view banner during the current browser session
122. Show exactly what changed from the last applied saved board view inside the modified-view banner during the current browser session
123. Show saved-view versus current-view card and list counts inside the modified-view banner during the current browser session
124. Show whether the current board view has more or fewer cards and lists than the last applied saved view during the current browser session
125. Reset individual modified-view changes back to the saved view directly from the modified-view banner during the current browser session
126. Highlight the source saved board view in the saved-views list when the current board view is a modified version of it during the current browser session
127. Search saved board views by name and summary details during the current browser session
128. Highlight matching text inside saved-view search results during the current browser session
129. Prioritize saved-view name matches ahead of summary-only matches during saved-view search in the current browser session
130. Show whether a saved-view search result matched the name or the summary during the current browser session
131. Apply the top saved-view search result by pressing Enter in the saved-view search box during the current browser session
132. Suggest saved-view names while typing in the saved-view search box during the current browser session
133. Clear the saved-view search box by pressing Esc during the current browser session
134. Match saved-view state labels like Default, Active, and Source during saved-view search in the current browser session
135. Match saved-view shortcut labels like Alt+1 during saved-view search in the current browser session
136. Match saved-view timestamp text during saved-view search in the current browser session
137. Move through saved-view search results with Up and Down before pressing Enter during the current browser session
138. Jump to the first or last saved-view search result with Home and End during the current browser session
139. Save and reopen recent saved-view searches during the current browser session
140. Show current match counts on recent saved-view search chips during the current browser session
141. Remove individual recent saved-view searches without clearing the whole list during the current browser session
142. Clear stale recent saved-view searches with zero current matches without clearing the whole list during the current browser session
143. Visually flag stale recent saved-view searches with zero current matches during the current browser session
144. Keep recent saved-view searches with current matches ahead of stale ones during the current browser session
145. Preview the only current saved-view match on recent saved-view search chips during the current browser session
146. Show active versus stale counts in the recent saved-view search header during the current browser session
147. Hide stale recent saved-view searches without clearing them during the current browser session
148. Remember the hidden stale recent saved-view search state for each board during the current browser session
149. Show affected counts on recent saved-view search cleanup actions during the current browser session
150. Remove individual recent board-search entries without clearing the whole board-search history during the current browser session
151. Show current card counts on recent board-search chips during the current browser session
152. Clear empty recent board-search entries without clearing the whole board-search history during the current browser session
153. Hide empty recent board-search entries without clearing them during the current browser session
154. Remember the hidden empty recent board-search state for each board during the current browser session
155. Keep recent board-search entries with current card matches ahead of empty ones during the current browser session
156. Preview the only current card match on recent board-search chips during the current browser session
157. Show current list counts on recent board-search chips during the current browser session
158. Show when recent board-search matches are spread across multiple lists during the current browser session
159. Show the matching list name on recent board-search chips when results stay inside one list during the current browser session
160. Preview the first matching list name on recent board-search chips when results span multiple lists during the current browser session
161. Show both matching list names on recent board-search chips when results span exactly two lists during the current browser session
162. Show full current list coverage on recent board-search chips while hovering during the current browser session
163. Highlight the active recent board-search chip when its search is currently applied during the current browser session
164. Keep the active recent board-search chip visible and pinned first while its search is currently applied during the current browser session
165. Clear the active recent board-search directly by clicking its pinned chip again during the current browser session
166. Show an explicit Active badge on the currently applied recent board-search chip during the current browser session
167. Clear the current board search automatically when the active recent board-search chip is removed from history during the current browser session
168. Show the currently applied recent board-search by name in the recent-search header during the current browser session
169. Show the current card count beside the applied recent board-search in the recent-search header during the current browser session
170. Show both current card and list counts beside the applied recent board-search in the recent-search header during the current browser session
171. Clear the applied recent board-search directly from the recent-search header during the current browser session
172. Keep recent board-search chips with more current card matches ahead of smaller matches while preserving the active chip and empty chips during the current browser session
173. Keep recent board-search chips with the same current card count ordered by fewer current lists first during the current browser session
174. Show the actual matching list name in the applied recent board-search header summary when the search is concentrated inside one list during the current browser session
175. Show both actual matching list names in the applied recent board-search header summary when the search is concentrated inside exactly two lists during the current browser session
176. Preview the first actual matching list name in the applied recent board-search header summary when the search spans more than two lists during the current browser session
177. Show full current list coverage on hover for the applied recent board-search header summary during the current browser session
178. Focus the main board search directly from the applied recent board-search header summary during the current browser session
179. Preview the only current matching card title in the applied recent board-search header summary during the current browser session
180. Show the current list name inline with the only matching card in the applied recent board-search header summary during the current browser session
181. Show the current assignee inline with the only matching card in the applied recent board-search header summary during the current browser session
182. Show the current label inline with the only matching card in the applied recent board-search header summary during the current browser session
183. Show the current priority inline with the only matching card in the applied recent board-search header summary during the current browser session
184. Show the current due state inline with the only matching card in the applied recent board-search header summary during the current browser session
185. Show the current checklist progress inline with the only matching card in the applied recent board-search header summary during the current browser session
186. Show the current comment count inline with the only matching card in the applied recent board-search header summary during the current browser session
187. Open the only matching card directly from the applied recent board-search header during the current browser session
188. Keep the workspace recent activity panel visible beside longer board lists on larger screens
189. Keep the workspace board filters visible while browsing longer board lists on larger screens
190. Show active workspace filters as removable chips so each workspace filter can be cleared individually
191. Remember the current workspace filters during the current browser session
192. Sync the current workspace filters into the workspace URL
193. Copy the current filtered workspace view link directly from the workspace page
194. Suggest current workspace board names while typing in the workspace search box
195. Save and reopen recent workspace searches during the current browser session
196. Show current board counts on recent workspace-search chips during the current browser session
197. Clear empty recent workspace-search entries without clearing the whole workspace-search history during the current browser session
198. Hide empty recent workspace-search entries without clearing them during the current browser session
199. Remember the hidden empty recent workspace-search state during the current browser session
200. Keep recent workspace-search entries with current board matches ahead of empty ones during the current browser session
201. Preview the only current board match on recent workspace-search chips during the current browser session
202. Show active versus empty counts in the recent workspace-search header during the current browser session
203. Keep the active recent workspace-search visible and pinned first while that search is currently applied during the current browser session
204. Clear the active recent workspace-search directly by clicking its pinned chip again during the current browser session
205. Show an explicit Active badge on the currently applied recent workspace-search chip during the current browser session
206. Clear the current workspace search automatically when the active recent workspace-search chip is removed from history during the current browser session
207. Show the currently applied recent workspace-search by name in the recent-search header during the current browser session
208. Show the current board count beside the applied recent workspace-search in the recent-search header during the current browser session
209. Clear the applied recent workspace-search directly from the recent-search header during the current browser session
210. Keep recent workspace-search chips with more current board matches ahead of smaller matches while preserving the active chip and empty chips during the current browser session
211. Open the only matching board directly from the applied recent workspace-search header during the current browser session
212. Focus the main workspace search directly from the applied recent workspace-search header summary during the current browser session
213. Show the current board visibility inline with the only matching board in the applied recent workspace-search header summary during the current browser session
214. Show the current star state inline with the only matching board in the applied recent workspace-search header summary during the current browser session
215. Show the current list count inline with the only matching board in the applied recent workspace-search header summary during the current browser session
216. Show the current card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session
217. Show the current member count inline with the only matching board in the applied recent workspace-search header summary during the current browser session
218. Show the current description inline with the only matching board in the applied recent workspace-search header summary during the current browser session
219. Show the full current description on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
220. Show the current board theme inline with the only matching board in the applied recent workspace-search header summary during the current browser session
221. Show current member names on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
222. Show the current board progress inline with the only matching board in the applied recent workspace-search header summary during the current browser session
223. Show the current due-soon card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session
224. Show the current done-card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session
225. Show the current remaining-card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session
226. Show the full done-card ratio on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
227. Show the full due-soon ratio on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
228. Show the full remaining-card ratio on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
229. Show the current cards-per-list density on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
230. Show the current cards-per-member load on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
231. Show the current lists-per-member load on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
232. Show the current due-soon workload per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
233. Show the current remaining workload per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
234. Show the current done workload per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
235. Show the current done density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
236. Show the current due-soon density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
237. Show the current remaining density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
238. Show the current member density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
239. Show the current due-soon share of remaining work on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
240. Show the current done-versus-remaining balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
241. Show the current due-soon-versus-done balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
242. Show the current due-soon-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
243. Show the current remaining-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
244. Show the current done-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
245. Show the current cards-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
246. Show the current lists-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
247. Show the current team coverage per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
248. Show the current team coverage per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
249. Show the current team coverage per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
250. Show the current team coverage per card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
251. Show the current list spread per card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
252. Show the current list spread per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
253. Show the current list spread per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
254. Show the current list spread per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
255. Show the current cards-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
256. Show the current remaining-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
257. Show the current done-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
258. Show the current due-soon-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
259. Show the current remaining work per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
260. Show the current due-soon work per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
261. Show the current done work per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
262. Show the current done work per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
263. Show the current due-soon work per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
264. Show the current remaining work per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
265. Show the current total cards per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
266. Show the current total cards per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
267. Show the current total cards per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
268. Show the current due-soon share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
269. Show the current remaining share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
270. Show the current done share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
271. Show the current remaining-versus-due-soon balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
272. Show the current non-due-soon share of remaining work on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
273. Show the current non-due-soon share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
274. Show the current non-due-soon-versus-due-soon balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
275. Show the current non-due-soon cards per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
276. Show the current due-soon cards per non-due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
277. Show the current non-due-soon cards per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session
278. Run an automated smoke check for auth, workspace, and board CRUD flows with `npm run smoke` while the dev server is running
279. Cover both fresh account registration and sign-in inside the automated smoke check before running workspace and board CRUD verification
280. Cover auth failure cases inside the automated smoke check, including missing tokens, invalid tokens, invalid passwords, and duplicate registration rejection
281. Cover board and workspace validation failures inside the automated smoke check, including invalid board, list, card, comment, and checklist payloads
282. Cover not-found routes and board business-rule guards inside the automated smoke check, including missing boards/lists/cards plus duplicate-member and last-member protection
283. Cover move and reorder guard cases inside the automated smoke check, including invalid move payloads, same-list card moves, missing target lists, and edge reorders
284. Cover archive and restore guard cases inside the automated smoke check, including missing archived resources and restore attempts when no active lists exist
285. Cover auth payload validation inside the automated smoke check, including invalid login emails and mismatched register passwords
286. Cover nested child-resource not-found cases inside the automated smoke check, including missing members, comments, and checklist items
287. Cover reorder payload validation inside the automated smoke check, including invalid card and list direction values
288. Cover the remaining missing-resource board and workspace action routes inside the automated smoke check, including missing board star/duplicate/delete plus missing list and card duplicate/archive/delete actions
289. Return a friendly success response from `http://localhost:5000/` so the backend root URL no longer shows a bare 404 during local development
290. Cover the backend root route and unknown API route handling inside the automated smoke check, including the friendly `/` response and the structured `/api/*` 404 message
291. Cover remaining nested parent-resource not-found cases inside the automated smoke check, including missing board create targets plus missing list and card move, reorder, and checklist-create targets
292. Cover the remaining nested missing-board action families inside the automated smoke check, including member, list, card, comment, and checklist edit, archive, restore, delete, move, and reorder routes
293. Cover stricter validation branches inside the automated smoke check, including invalid workspace-board visibility, invalid list accent colors, invalid card priorities, too-short member names, and too-short comment and checklist updates
294. Cover remaining boundary validation branches inside the automated smoke check, including missing login passwords, short register passwords, missing confirm passwords, invalid board themes, short list names, long member names, short card titles, long assignees, and overlong comment and checklist updates
295. Cover the remaining auth and board-details boundary validation branches inside the automated smoke check, including missing login emails, missing and short register names, missing and invalid register emails, missing register passwords, and board name and description length requirements
296. Cover the remaining create-time validation branches inside the automated smoke check, including short list names, invalid list accents, short card titles, invalid card priorities, long assignees, and short and long comment and checklist payloads
297. Verify workspace-overview state changes inside the automated smoke check, including active and archived board presence plus active board counts across create, star, duplicate, archive, restore, and delete flows
298. Verify board-detail state changes inside the automated smoke check, including list order, member membership, card movement, comment and checklist persistence, and archived card and list transitions across the board lifecycle
299. Verify workspace summary metrics inside the automated smoke check, including board-summary list and card counts plus workspace member and open-card totals across board, member, card, archive, restore, and cleanup flows
300. Verify recent-activity feeds inside the automated smoke check, including latest workspace and board activity entries for board creation, updates, starring, list creation, member removal, card creation, comment edits, checklist removal, archive, restore, and delete flows
301. Verify done-list progress calculations inside the automated smoke check, including board-detail and workspace-summary done counts, due-soon counts, and completion percentages when cards move into a Done list and duplicate-card cleanup changes totals
302. Verify archived duplicate-board summaries inside the automated smoke check, including preserved copied board fields, counts, progress, and member names after archiving the duplicate
303. Verify workspace board ordering inside the automated smoke check, including starred-first alphabetical active boards and newest-first archived boards across create, star, duplicate, archive, restore, and delete flows
304. Verify board-details archive visibility transitions inside the automated smoke check, including archived boards returning the board not found response and restored boards loading again with the latest restore activity

## Run the project

From the root folder:

```bash
npm install
npm run dev
```

In a second terminal, run the automated smoke check:

```bash
npm run smoke
```

The smoke check now verifies both auth paths too:

```text
Demo login with the built-in account, then register and sign in with a fresh disposable account before continuing through workspace and board CRUD checks.
```

It also verifies the main auth failure paths:

```text
Protected API requests without a token fail, invalid tokens fail, bad passwords fail, and duplicate email registration is rejected.
```

It also verifies the main validation failure paths:

```text
Invalid board, list, card, comment, and checklist requests return the expected validation errors before the smoke check continues through the happy-path CRUD flow.
```

It also verifies reorder payload validation:

```text
Invalid list reorder directions and invalid card reorder directions return the expected validation errors before the smoke check continues into the normal reorder flow.
```

It also verifies not-found and rule-guard failures:

```text
Missing board, list, and card routes return the expected 404 responses, duplicate board members are rejected, and the last board member cannot be removed.
```

It also verifies move and reorder guard failures:

```text
Invalid card move payloads fail, cards cannot be moved into the same list, missing target lists are rejected, and top-edge or left-edge reorders return the expected guard errors.
```

It also verifies archive and restore guard failures:

```text
Missing archived cards, archived lists, and archived boards are rejected correctly, and archived cards cannot be restored until at least one active list exists again.
```

It also verifies auth payload validation:

```text
Invalid login email formats and mismatched register passwords return the expected validation errors before the smoke check continues.
```

It also verifies nested child-resource not-found cases:

```text
Missing board members, missing comments, and missing checklist items return the expected 404 responses for their edit, toggle, and delete routes.
```

Client URL:

```text
http://localhost:5173
```

Backend API URL:

```text
http://localhost:5000/api/health
```

Login page URL:

```text
http://localhost:5173/login
```

Register page URL:

```text
http://localhost:5173/register
```

Workspace page URL:

```text
http://localhost:5173/workspace
```

Board page example:

```text
http://localhost:5173/boards/board_001
```

Current interactive board feature:

```text
Create new cards, create new lists, collapse and expand lists, bulk collapse or expand visible lists, add members, remove members, view live board activity, star the current board, duplicate the current board, archive the current board, delete the current board, archive and restore cards, delete archived cards permanently, archive and restore lists, delete archived lists permanently, edit board details, edit lists, delete lists, duplicate lists, reorder cards inside a list, reorder lists across the board, move cards between lists, drag cards between lists, drag cards to reorder them, drag whole lists across the board, set card assignees, duplicate cards, filter cards by search, list, assignee, label, priority, and due state, sort the current card view, remember the current filter and sort state during the browser session, review active filters as removable chips, sync the current board view into the URL, copy the current board view link, keep collapsed lists in the shared board URL, reset the full board view in one click, jump to quick board views for My Cards, High Priority, and Due Today, keep empty lists visible while filtering, show visible versus total card counts during filtered board views, show inline empty-state messages inside board lists during filtered views, highlight matching search text inside board lists and cards during filtered views, focus board search from the keyboard with `/` or `Ctrl+K`, suggest current board terms inside the board search input, save and reapply recent board searches during the current browser session, clear only the current board search without resetting other filters, remove individual recent board-search entries without clearing the whole board-search history during the current browser session, show current card counts on recent board-search chips during the current browser session, clear empty recent board-search entries without clearing the whole board-search history during the current browser session, hide empty recent board-search entries without clearing them during the current browser session, remember the hidden empty recent board-search state for each board during the current browser session, keep recent board-search entries with current card matches ahead of empty ones during the current browser session, preview the only current card match on recent board-search chips during the current browser session, show current list counts on recent board-search chips during the current browser session, show when recent board-search matches are spread across multiple lists during the current browser session, show the matching list name on recent board-search chips when results stay inside one list during the current browser session, preview the first matching list name on recent board-search chips when results span multiple lists during the current browser session, show both matching list names on recent board-search chips when results span exactly two lists during the current browser session, show full current list coverage on recent board-search chips while hovering during the current browser session, highlight the active recent board-search chip when its search is currently applied during the current browser session, keep the active recent board-search chip visible and pinned first while its search is currently applied during the current browser session, clear the active recent board-search directly by clicking its pinned chip again during the current browser session, show an explicit Active badge on the currently applied recent board-search chip during the current browser session, clear the current board search automatically when the active recent board-search chip is removed from history during the current browser session, show the currently applied recent board-search by name in the recent-search header during the current browser session, show the current card count beside the applied recent board-search in the recent-search header during the current browser session, show both current card and list counts beside the applied recent board-search in the recent-search header during the current browser session, clear the applied recent board-search directly from the recent-search header during the current browser session, keep recent board-search chips with more current card matches ahead of smaller matches while preserving the active chip and empty chips during the current browser session, keep recent board-search chips with the same current card count ordered by fewer current lists first during the current browser session, show the actual matching list name in the applied recent board-search header summary when the search is concentrated inside one list during the current browser session, show both actual matching list names in the applied recent board-search header summary when the search is concentrated inside exactly two lists during the current browser session, preview the first actual matching list name in the applied recent board-search header summary when the search spans more than two lists during the current browser session, show full current list coverage on hover for the applied recent board-search header summary during the current browser session, focus the main board search directly from the applied recent board-search header summary during the current browser session, preview the only current matching card title in the applied recent board-search header summary during the current browser session, show the current list name inline with the only matching card in the applied recent board-search header summary during the current browser session, show the current assignee inline with the only matching card in the applied recent board-search header summary during the current browser session, show the current label inline with the only matching card in the applied recent board-search header summary during the current browser session, show the current priority inline with the only matching card in the applied recent board-search header summary during the current browser session, show the current due state inline with the only matching card in the applied recent board-search header summary during the current browser session, show the current checklist progress inline with the only matching card in the applied recent board-search header summary during the current browser session, show the current comment count inline with the only matching card in the applied recent board-search header summary during the current browser session, open the only matching card directly from the applied recent board-search header during the current browser session, save and reopen named board views during the current browser session, rename saved board views during the current browser session, duplicate saved board views during the current browser session, reorder saved board views during the current browser session, show compact summaries for saved board views during the current browser session, clear all saved board views during the current browser session, restore the last bulk-cleared saved board views during the current browser session, set and auto-open a default saved board view during the current browser session, show preview list and card counts for saved board views during the current browser session, copy direct board links for saved board views during the current browser session, export saved board views as a JSON backup during the current browser session, import saved board views from a JSON backup during the current browser session, prevent duplicate saved board view names by auto-adjusting them during save, rename, duplicate, and import, show last-updated timestamps for saved board views during the current browser session, reopen the first six saved board views with keyboard shortcuts during the current browser session, cycle through saved board views one by one from the board filter area during the current browser session, cycle through saved board views from the keyboard with Alt+Left and Alt+Right during the current browser session, show when the current board view has changed from the last applied saved view during the current browser session, update the last applied saved board view directly from the modified-view banner during the current browser session, save a modified saved board view as a new board view directly from the modified-view banner during the current browser session, show exactly what changed from the last applied saved board view inside the modified-view banner during the current browser session, show saved-view versus current-view card and list counts inside the modified-view banner during the current browser session, show whether the current board view has more or fewer cards and lists than the last applied saved view during the current browser session, reset individual modified-view changes back to the saved view directly from the modified-view banner during the current browser session, highlight the source saved board view in the saved-views list when the current board view is a modified version of it during the current browser session, search saved board views by name and summary details during the current browser session, highlight matching text inside saved-view search results during the current browser session, prioritize saved-view name matches ahead of summary-only matches during saved-view search in the current browser session, show whether a saved-view search result matched the name or the summary during the current browser session, apply the top saved-view search result by pressing Enter in the saved-view search box during the current browser session, suggest saved-view names while typing in the saved-view search box during the current browser session, clear the saved-view search box by pressing Esc during the current browser session, match saved-view state labels like Default, Active, and Source during saved-view search in the current browser session, match saved-view shortcut labels like Alt+1 during saved-view search in the current browser session, match saved-view timestamp text during saved-view search in the current browser session, move through saved-view search results with Up and Down before pressing Enter during the current browser session, jump to the first or last saved-view search result with Home and End during the current browser session, save and reopen recent saved-view searches during the current browser session, show current match counts on recent saved-view search chips during the current browser session, remove individual recent saved-view searches without clearing the whole list during the current browser session, clear stale recent saved-view searches with zero current matches without clearing the whole list during the current browser session, visually flag stale recent saved-view searches with zero current matches during the current browser session, keep recent saved-view searches with current matches ahead of stale ones during the current browser session, preview the only current saved-view match on recent saved-view search chips during the current browser session, show active versus stale counts in the recent saved-view search header during the current browser session, hide stale recent saved-view searches without clearing them during the current browser session, remember the hidden stale recent saved-view search state for each board during the current browser session, show affected counts on recent saved-view search cleanup actions during the current browser session, add card comments, edit card comments, remove card comments, add checklist items, edit checklist items, remove checklist items, edit card details, and delete cards on the board page.
```

Current interactive workspace feature:

```text
View workspace stats, browse boards, use a full-width responsive workspace layout, keep recent activity visible beside longer board lists on larger screens, keep workspace board filters visible while browsing longer board lists on larger screens, see active workspace filters as removable chips, remember the current workspace filters during the current browser session, sync the current workspace filters into the workspace URL, copy the current filtered workspace view link directly from the workspace page, suggest current workspace board names while typing in the workspace search box, save and reopen recent workspace searches during the current browser session, show current board counts on recent workspace-search chips during the current browser session, clear empty recent workspace-search entries without clearing the whole workspace-search history during the current browser session, hide empty recent workspace-search entries without clearing them during the current browser session, remember the hidden empty recent workspace-search state during the current browser session, keep recent workspace-search entries with current board matches ahead of empty ones during the current browser session, preview the only current board match on recent workspace-search chips during the current browser session, show active versus empty counts in the recent workspace-search header during the current browser session, keep the active recent workspace-search visible and pinned first while that search is currently applied during the current browser session, clear the active recent workspace-search directly by clicking its pinned chip again during the current browser session, show an explicit Active badge on the currently applied recent workspace-search chip during the current browser session, clear the current workspace search automatically when the active recent workspace-search chip is removed from history during the current browser session, show the currently applied recent workspace-search by name in the recent-search header during the current browser session, show the current board count beside the applied recent workspace-search in the recent-search header during the current browser session, clear the applied recent workspace-search directly from the recent-search header during the current browser session, keep recent workspace-search chips with more current board matches ahead of smaller matches while preserving the active chip and empty chips during the current browser session, open the only matching board directly from the applied recent workspace-search header during the current browser session, focus the main workspace search directly from the applied recent workspace-search header summary during the current browser session, show the current board visibility inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current star state inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current list count inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current member count inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current description inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the full current description on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current board theme inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show current member names on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current board progress inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done-card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining-card count inline with the only matching board in the applied recent workspace-search header summary during the current browser session, show the full done-card ratio on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the full due-soon ratio on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the full remaining-card ratio on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current cards-per-list density on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current cards-per-member load on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current lists-per-member load on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon workload per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining workload per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done workload per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current member density per list on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon share of remaining work on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done-versus-remaining balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon-versus-done balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current cards-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current lists-versus-team balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current team coverage per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current team coverage per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current team coverage per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current team coverage per card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current list spread per card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current list spread per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current list spread per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current list spread per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current cards-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon-versus-lists balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining work per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon work per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done work per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done work per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon work per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining work per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current total cards per done card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current total cards per remaining card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current total cards per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current done share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current remaining-versus-due-soon balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current non-due-soon share of remaining work on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current non-due-soon share of total cards on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current non-due-soon-versus-due-soon balance on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current non-due-soon cards per due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current due-soon cards per non-due-soon card on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, show the current non-due-soon cards per member on hover for the only matching board in the applied recent workspace-search header summary during the current browser session, see live recent activity, star boards, create a new board, edit board details, filter boards by search, visibility, and star status, archive and restore boards, delete archived boards permanently, duplicate boards, and delete boards from the workspace page.
```

Note:

```text
New demo cards stay available while the current dev server process is running.
```

```text
Registered users created from /register also stay available while the current server process is running.
```

Demo login credentials for this step:

```text
Email: demo@trellis.com
Password: password123
```
