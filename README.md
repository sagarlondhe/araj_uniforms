# Multi-School Uniform Ordering (WhatsApp-Integrated)

Starter Next.js app scaffold for a multi-school uniform ordering platform with WhatsApp ordering.

Quick start

1. Install deps:

```bash
npm install
```

2. Run dev server:

```bash
npm run dev
```

3. Open http://localhost:3000

Notes
- This is a minimal starter: API routes return sample data from memory under `pages/api`.
- Keep secrets in server-side environment variables; never use a `NEXT_PUBLIC_` prefix for credentials.
- Provision administrator roles only through a trusted, server-side process.

MongoDB integration (dev)

- Set `MONGODB_URI` in your environment to point to your MongoDB Atlas or local DB.
- Seed the database with sample data by calling the seed API route:

```bash
# start the dev server first
npm run dev

# then open in browser or curl:
http://localhost:3000/api/seed
```

Notes
- API routes are now backed by MongoDB via Mongoose. Schools and products are stored in collections.
- For production, secure the `seed` route or remove it and use a secure migration/seed process.

Cloudinary

- Set the following environment variables for image uploads:

	- `CLOUDINARY_CLOUD_NAME`
	- `CLOUDINARY_API_KEY`
	- `CLOUDINARY_API_SECRET`

Admin authentication

- Set `ADMIN_PW` only if using the `/api/admin/login` password flow.
- Set `JWT_SECRET` and `JWT_REFRESH_SECRET` to different random values of at least 32 characters. `ADMIN_JWT_SECRET` is accepted as a legacy alias for `JWT_SECRET`.
- Public registration always creates a regular user. Provision administrator roles through a trusted, server-side process; administrative APIs verify the active database role.

The admin UI uses `/api/admin/upload` to upload images to Cloudinary. The upload endpoint accepts a data-URL or remote image URL.

WhatsApp Integration
- The cart page builds an encoded WhatsApp message and opens `https://wa.me`.

## Deployment

### Prerequisites
- MongoDB Atlas account (free tier available)
- Vercel account (free tier available)
- Cloudinary account (free tier available)

### Step 1: Set up MongoDB Atlas
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster (free tier)
3. Create a database user with read/write permissions
4. Whitelist IP addresses (or use 0.0.0.0/0 for Vercel)
5. Get your connection string: `mongodb+srv://<username>:<password>@cluster.mongodb.net/<dbname>`

### Step 2: Deploy to Vercel
1. Push your code to GitHub
2. Go to https://vercel.com and sign up/login
3. Import your GitHub repository
4. Add environment variables in Vercel project settings:
   - `MONGODB_URI` - Your MongoDB Atlas connection string
   - `ADMIN_PW` - Your admin password
   - `JWT_SECRET` - JWT signing secret (at least 32 random characters)
   - `JWT_REFRESH_SECRET` - Separate refresh-token signing secret (at least 32 random characters)
   - `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
   - `CLOUDINARY_API_KEY` - Your Cloudinary API key
   - `CLOUDINARY_API_SECRET` - Your Cloudinary API secret
5. Click Deploy

### Step 3: Post-Deployment
- The `/api/seed` endpoint is now protected and requires admin authentication
- Access the admin panel using the credentials you set
- Seed your database by calling `/api/seed` with admin token in Authorization header

### Environment Variables Reference
See `.env.example` for all required environment variables.

### Security Notes
- Never commit `.env.local` to version control
- Rotate any credentials that have ever been committed or exposed
- Use strong, unique passwords for production
- The seed endpoint is protected with admin authentication
- Consider adding rate limiting for API routes in production
