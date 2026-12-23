---
'@rocket.chat/meteor': minor
'@rocket.chat/rest-typings': minor
---

`chat.search` searches every room the user is subscribed to when `roomId` is left out and global search is on, and the new `chat.getSearchProvider` endpoint returns the message search provider. The message search of the web client uses both, and the `rocketchatSearch.search` and `rocketchatSearch.getProvider` realtime API methods are deprecated and will be removed in 10.0.0.
