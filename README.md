# Dime

Dime helps college students plan hangouts that fit everyone's budget, without anyone having to share what they can spend.

**Status:** working demo. You can plan a hangout from start to finish, and the places are real spots in Berkeley's Southside, checked in December 2026. The friends and deals are made-up sample data. There are no accounts yet, so you can't invite real friends.

## The problem

Students get invited to plans they can't comfortably afford, and saying so in front of friends is awkward.

## What you can do

- **Explore the map** of 72 places, with a price on each one, and filter it by free or by vibe
- **Set your preferences:** your max budget, the days and times you're free, and vibes
- **Open any place** for its hours, typical cost, menu prices, and address
- **Get up to eight ideas** that fit everyone's budget and schedule
- **Swap the list for new ideas**, up to twice, if more than half the group agrees
- **Rank your favorites** and see who in the group is done
- **See the final hangout** and the order your group ranked the ideas
- **Save it to your profile**, which is kept in your browser only
- **Browse sample student deals** by category

## How budgets stay private

Dime uses the lowest budget in the group to choose ideas, but never shows that number, because it would give away someone's budget. The matching runs on the server, which sends back only the ideas that fit. Your friends' budgets are never sent to your browser.

## How the group picks

Dime looks at every vibe someone in the group picked, and puts the most popular matches first, with a mix so one vibe can't fill the list. The person planning doesn't get extra say.

With six to eight ideas, everyone's top five count, worth 5, 4, 3, 2, and 1 points. With three to five ideas, the top three count, worth 3, 2, and 1. The rest get nothing. The most points wins, and ties go to the idea with more first places. If it's still tied, the group sees all the winners. Dime shows the final order but not the points, because they could hint at who voted for what.

## What's next

- [ ] Accounts, so real friends can join a hangout
- [ ] Real deals
- [ ] A hangout summary at the top of the page
- [ ] Past budgets by type of activity
- [ ] Separate budgets for food and activities, for when the group hasn't decided

## Credits

The map, addresses, and walking times use data from [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (LTS version)
2. Run `npm install`
3. Run `npm run dev`
4. Open http://localhost:3000

## Built with

Next.js, React, and CSS

## Credits

Dime began as a team class project at UC Berkeley.
