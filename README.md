# Dime

Dime helps college students plan hangouts that fit everyone's budget, without anyone having to share what they can spend.

**Status:** working demo. You can plan a hangout from start to finish, but the friends, places, prices, and deals are all made-up sample data. There are no accounts yet, so you can't invite real friends.

## The problem

Students get invited to plans they can't comfortably afford, and saying so in front of friends is awkward.

## What you can do

- **Set your preferences:** your max budget, the days and times you're free, areas, and vibes
- **Get up to three ideas** that fit everyone's budget and schedule
- **Rank them** and see who in the group is done
- **See the final hangout** and how many points each idea got
- **Save it to your profile**, which is kept in your browser only
- **Browse sample student deals** by category

## How budgets stay private

Dime uses the lowest budget in the group to choose ideas, but never shows that number, because it would give away someone's budget. The matching runs on the server, which sends back only the ideas that fit. Your friends' budgets are never sent to your browser.

## How the group picks

Everyone ranks the ideas. With three ideas, first place earns 3 points, second earns 2, and third earns 1. The most points wins, and ties go to the idea with more first places. If it's still tied, the group sees all the winners.

## What's next

- [ ] Accounts, so real friends can join a hangout
- [ ] Real places, prices, and deals
- [ ] A hangout summary at the top of the page
- [ ] Past budgets by type of activity
- [ ] Separate budgets for food and activities, for when the group hasn't decided

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (LTS version)
2. Run `npm install`
3. Run `npm run dev`
4. Open http://localhost:3000

## Built with

Next.js, React, and CSS

## Credits

Dime began as a team class project at UC Berkeley.
