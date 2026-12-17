# Connecting the FEGE admin

Until these steps are done the shop runs on the starter products in `src/data/seed.ts`, and `/admin` stays locked.

1. **Create the project.** Sign up at [supabase.com](https://supabase.com) and create a new project.
2. **Create the tables.** Open **SQL Editor**, paste everything from `supabase/setup.sql`, and press **Run**. This also adds the current products, lookbook and homepage text.
3. **Create your login.** Go to **Authentication > Users > Add user**, enter your email and a strong password, and tick **Auto Confirm User**.
4. **Make that login an admin.** In **SQL Editor**, run this with your own email:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
5. **Turn off public sign-ups.** In the **Authentication** settings, disable new user sign-ups. A stranger's account couldn't open the admin anyway, but nobody needs one.
6. **Add the keys.** Copy the Project URL and the **publishable** key from the project's API settings into a file called `.env.local` in the project root:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
   ```

   Never use the **secret** or `service_role` key here. The site doesn't need it.
7. **Restart** `npm run dev` and open `/admin`.
8. **Go live.** Add the same two variables to the hosting project's environment variables, then redeploy.

## Good to know

- To add another admin, repeat steps 3 and 4. To remove one, delete the user under Authentication.
- Free Supabase projects pause after about a week without activity. The shop keeps showing its last saved pages, but the admin and new orders won't work until the project is resumed from the Supabase dashboard.
- After changing `schema.sql` or `src/data/seed.ts`, run `node supabase/build-setup.mts` to rebuild `setup.sql`.
