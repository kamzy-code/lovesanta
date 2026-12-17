- route.ts at the root level groups routes based on their access permission requirements. I.e routes with the same type of access behavior
- Main code files start from the src folder.

**src/actions**
- The actions folder holds all server actions for all routes. Each action has the input value types, the form error state type consisting of the input value error and general submission error and the overall formstate consisiting of the form submission status, form errors and input values. 
- For Activity actions, add activity is the only action that exists, event has create and edit, auth has login, signup. verify email password reset and onbaording actions.
- Actions are put in separate files, verify and refactor them to be put in single files for each module just like a controller class, extract reusable server action validation or business logic layers into helper functions.
- The create event action after creation sends a join request to add the creator to the event. refactoor to one request and handle the join from the server side. 
- The catch block in actions are the same. extract to a function.
- No client side validation for event and activity inputs on the server actions.
- create a helper for parsing zod errors
- refactor all auth server actions, create procedures for them and move their business logic to the procedure.

**src/trpc**
- trpc provides both server and client acess modules that you use to acess procedures in server and client files/components

**src/server**
- db.ts uses the prisma adapter to initialize and create a prisma client stored as db that will be the module used globally to acess the database both on server and client files. 
- methods.ts holds business logic for matching and rematching pairs.
- auth holds the next auth config and index.ts holds the next auth initialization logic using the config and also credential signin validation logic. 
- cerdential signin doesn't pass exact error messages instead it passes a genereic message for all errors which is not helpful.
- trpc.ts and root.ts are trpc intitalization and config files that the server and client trpc module uses.
- routers holds all module level routers while root.ts holds the app level router where all module level routers are registered.

**schemas**
- holds schema files used by the frontend.

**lib**
- holds helper functions and the db folder holds helper functions that interact with the db.

**src/components**
- holds ui, and reusable components as well as hooks.

**src/app**
- /api holds trpc and next auth client initialization or registration routes.
- /_components holds component files

**pairing logic**
- it uses a protected procedure so when called it verifies the user has a session first.
- Then input (participantID, eventId, activityId) is validated on the procedure via zod
- it then fetches the participant from the db using participantId, throws an error if not found and if found verifies the participant.userId matches the current session userId
- it then fetches the activity using activityId and includes the activity selects just the status and eventId, if there's no activity found or the activity.eventId is not equal to the eventId parsed in the request it throws an error (though it throws the same error for both cases which I don't know if it's ok for clarty sake).
- checks that the activity is currently active before doing any pairing if not sends back the proper error message.
- checks if the participant has an existing pair if yes calls rematch participant if no matches a new participant.

**Match participant**
- finds the activity using activityId and throws error if not found.
- finds who is currently giving to the participant for that activity maps the list and extract all giver Ids (i.e giverId)
- fetches all participants in that event and who they're receiving from in the gifting activity.
- filters out available receivers (i.e participants who are not receiving from anybody yet) && also is not giving the current participant looking for a match
- uses a method from lodash to get a random receiver from available receiver array.
- saves the match to db

**re-match participant**
- gets activity
- checks for how many attempts left and throws error if exceeded.
- gets previous matches from the match history table and extracts the receiver Ids of all old matches.
- finds current match and throws error if not found
- fetches current givers and extract their ids too.
- finds available receivers where their id is not the current participant or in previous receivers or givers, if no available receivers ends the rematch and leave the participant with current pair.
- else creates a new match history with current match, deletes the current match, get a random reciver and store.