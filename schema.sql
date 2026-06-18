-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. ENUMS & TYPES
-- ==========================================

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('client', 'freelancer');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE id_verification_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE job_status AS ENUM ('open', 'filled', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE application_status AS ENUM ('pending', 'shortlisted', 'hired', 'declined');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE contract_status AS ENUM ('ongoing', 'done', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE admin_role AS ENUM ('admin', 'super_admin');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE archive_type AS ENUM ('job', 'skill');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE transaction_type AS ENUM ('deposit_from_bank', 'withdraw_to_bank', 'escrow_fund', 'escrow_release', 'escrow_refund');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE transaction_status AS ENUM ('completed');
EXCEPTION WHEN duplicate_object THEN null; END $$;


-- ==========================================
-- 2. CORE TABLES
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    active_role user_role DEFAULT 'client' NOT NULL,
    active_status BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    available_balance NUMERIC DEFAULT 0.00 CHECK (available_balance >= 0.00) NOT NULL,
    escrow_balance NUMERIC DEFAULT 0.00 CHECK (escrow_balance >= 0.00) NOT NULL,
    currency VARCHAR DEFAULT 'USD' NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS connected_banks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    bank_name VARCHAR NOT NULL,
    account_name VARCHAR NOT NULL,
    account_number VARCHAR NOT NULL
);

CREATE TABLE IF NOT EXISTS profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    description TEXT CHECK (length(description) >= 150 AND length(description) <= 600),
    id_verification_status id_verification_status DEFAULT 'pending' NOT NULL
);

CREATE TABLE IF NOT EXISTS freelancer_details (
    profile_id UUID PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
    education JSONB,
    certifications JSONB,
    work_experience JSONB
);

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    UNIQUE(category_id, name)
);

CREATE TABLE IF NOT EXISTS user_skills (
    profile_id UUID REFERENCES profiles(user_id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (profile_id, skill_id)
);

CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT CHECK (length(description) >= 150 AND length(description) <= 600) NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    budget NUMERIC NOT NULL,
    status job_status DEFAULT 'open' NOT NULL,
    approved_by_admin BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS job_skills (
    job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, skill_id)
);

CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
    freelancer_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    proposal_text TEXT NOT NULL,
    bid_amount NUMERIC NOT NULL,
    status application_status DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(job_id, freelancer_id)
);

CREATE TABLE IF NOT EXISTS contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    freelancer_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    status contract_status DEFAULT 'ongoing' NOT NULL,
    budget NUMERIC NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_wallet_id UUID REFERENCES wallets(id) ON DELETE SET NULL,
    receiver_wallet_id UUID REFERENCES wallets(id) ON DELETE SET NULL,
    contract_id UUID REFERENCES contracts(id) ON DELETE SET NULL,
    amount NUMERIC CHECK (amount > 0) NOT NULL,
    transaction_type transaction_type NOT NULL,
    status transaction_status DEFAULT 'completed' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    receiver_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    message_text TEXT NOT NULL,
    attachment_urls TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    message TEXT NOT NULL,
    read_status BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE NOT NULL,
    reviewer_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    reviewee_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==========================================
-- 3. ADMIN & SYSTEM TABLES
-- ==========================================

CREATE TABLE IF NOT EXISTS admin_users (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    role admin_role DEFAULT 'admin' NOT NULL
);

CREATE TABLE IF NOT EXISTS system_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT NOT NULL,
    description TEXT NOT NULL,
    performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS archives_deleted_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    original_user_id UUID NOT NULL,
    backup_data JSONB NOT NULL,
    deleted_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS archives_deleted_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type archive_type NOT NULL,
    original_id UUID NOT NULL,
    backup_data JSONB NOT NULL,
    deleted_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==========================================
-- 4. FUNCTIONS & TRIGGERS
-- ==========================================

-- Admin check helper
CREATE OR REPLACE FUNCTION is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM admin_users
        WHERE user_id = check_user_id
    );
$$;

-- Trigger to sync auth.users to public.users
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.users (id, email)
    VALUES (new.id, new.email);
    
    INSERT INTO public.profiles (user_id)
    VALUES (new.id);
    
    INSERT INTO public.wallets (user_id)
    VALUES (new.id);
    
    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Trigger to process wallet balances on new transaction
CREATE OR REPLACE FUNCTION process_transaction() 
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
    IF NEW.transaction_type = 'deposit_from_bank' THEN
        UPDATE wallets SET available_balance = available_balance + NEW.amount WHERE id = NEW.receiver_wallet_id;
    ELSIF NEW.transaction_type = 'withdraw_to_bank' THEN
        UPDATE wallets SET available_balance = available_balance - NEW.amount WHERE id = NEW.sender_wallet_id;
    ELSIF NEW.transaction_type = 'escrow_fund' THEN
        UPDATE wallets SET available_balance = available_balance - NEW.amount, escrow_balance = escrow_balance + NEW.amount WHERE id = NEW.sender_wallet_id;
    ELSIF NEW.transaction_type = 'escrow_release' THEN
        UPDATE wallets SET escrow_balance = escrow_balance - NEW.amount WHERE id = NEW.sender_wallet_id;
        UPDATE wallets SET available_balance = available_balance + NEW.amount WHERE id = NEW.receiver_wallet_id;
    ELSIF NEW.transaction_type = 'escrow_refund' THEN
        UPDATE wallets SET escrow_balance = escrow_balance - NEW.amount, available_balance = available_balance + NEW.amount WHERE id = NEW.sender_wallet_id;
    END IF;
    
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_transaction_created
    AFTER INSERT ON transactions
    FOR EACH ROW EXECUTE FUNCTION process_transaction();

-- ------------------------------------------
-- Archiving Triggers
-- ------------------------------------------

-- Archive deleted users
CREATE OR REPLACE FUNCTION archive_deleted_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO archives_deleted_users (original_user_id, backup_data)
    VALUES (OLD.id, row_to_json(OLD));
    RETURN OLD;
END;
$$;

CREATE TRIGGER on_user_deleted
    BEFORE DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION archive_deleted_user();

-- Archive deleted jobs
CREATE OR REPLACE FUNCTION archive_deleted_job()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO archives_deleted_posts (type, original_id, backup_data)
    VALUES ('job', OLD.id, row_to_json(OLD));
    RETURN OLD;
END;
$$;

CREATE TRIGGER on_job_deleted
    BEFORE DELETE ON jobs
    FOR EACH ROW EXECUTE FUNCTION archive_deleted_job();

-- ------------------------------------------
-- Security Audit Log Triggers
-- ------------------------------------------

CREATE OR REPLACE FUNCTION log_administrative_action()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    log_desc TEXT;
BEGIN
    IF TG_TABLE_NAME = 'users' THEN
        IF OLD.active_role IS DISTINCT FROM NEW.active_role THEN
            log_desc := 'User ' || NEW.id || ' role changed from ' || OLD.active_role || ' to ' || NEW.active_role;
            INSERT INTO system_logs (event_type, description, performed_by) VALUES ('role_change', log_desc, auth.uid());
        END IF;
    ELSIF TG_TABLE_NAME = 'admin_users' THEN
        IF TG_OP = 'INSERT' THEN
            log_desc := 'User ' || NEW.user_id || ' granted ' || NEW.role || ' access';
            INSERT INTO system_logs (event_type, description, performed_by) VALUES ('admin_granted', log_desc, auth.uid());
        ELSIF TG_OP = 'UPDATE' AND OLD.role IS DISTINCT FROM NEW.role THEN
            log_desc := 'Admin ' || NEW.user_id || ' role changed from ' || OLD.role || ' to ' || NEW.role;
            INSERT INTO system_logs (event_type, description, performed_by) VALUES ('admin_role_change', log_desc, auth.uid());
        END IF;
    ELSIF TG_TABLE_NAME = 'profiles' THEN
        IF OLD.id_verification_status IS DISTINCT FROM NEW.id_verification_status THEN
            log_desc := 'User ' || NEW.user_id || ' ID verification status changed from ' || OLD.id_verification_status || ' to ' || NEW.id_verification_status;
            INSERT INTO system_logs (event_type, description, performed_by) VALUES ('verification_status_change', log_desc, auth.uid());
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER audit_user_role_change
    AFTER UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION log_administrative_action();

CREATE TRIGGER audit_admin_management
    AFTER INSERT OR UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION log_administrative_action();

CREATE TRIGGER audit_profile_verification
    AFTER UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION log_administrative_action();

-- ------------------------------------------
-- Verification Guard Triggers
-- ------------------------------------------

-- Guard Job Creation
CREATE OR REPLACE FUNCTION enforce_verified_client()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    client_status id_verification_status;
BEGIN
    SELECT id_verification_status INTO client_status FROM profiles WHERE user_id = NEW.client_id;
    IF client_status != 'approved' THEN
        RAISE EXCEPTION 'Action denied: Client ID verification status is %', client_status;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_verified_client_on_job
    BEFORE INSERT ON jobs
    FOR EACH ROW EXECUTE FUNCTION enforce_verified_client();

-- Guard Application Creation
CREATE OR REPLACE FUNCTION enforce_verified_freelancer()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    freelancer_status id_verification_status;
BEGIN
    SELECT id_verification_status INTO freelancer_status FROM profiles WHERE user_id = NEW.freelancer_id;
    IF freelancer_status != 'approved' THEN
        RAISE EXCEPTION 'Action denied: Freelancer ID verification status is %', freelancer_status;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_verified_freelancer_on_application
    BEFORE INSERT ON applications
    FOR EACH ROW EXECUTE FUNCTION enforce_verified_freelancer();


-- ==========================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE freelancer_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE archives_deleted_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE archives_deleted_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE connected_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Users
CREATE POLICY "Users can read their own user data" ON users FOR SELECT USING (auth.uid() = id OR is_admin());
CREATE POLICY "Users can update their own user data" ON users FOR UPDATE USING (auth.uid() = id OR is_admin());

-- Wallets
CREATE POLICY "Wallets are readable by owner" ON wallets FOR SELECT USING (auth.uid() = user_id OR is_admin());

-- Connected Banks
CREATE POLICY "Connected banks readable by owner" ON connected_banks FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "Users can insert own connected banks" ON connected_banks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own connected banks" ON connected_banks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own connected banks" ON connected_banks FOR DELETE USING (auth.uid() = user_id);

-- Transactions
CREATE POLICY "Transactions readable by sender or receiver" ON transactions FOR SELECT USING (
    (SELECT user_id FROM wallets WHERE id = transactions.sender_wallet_id) = auth.uid() OR
    (SELECT user_id FROM wallets WHERE id = transactions.receiver_wallet_id) = auth.uid() OR
    is_admin()
);

-- Profiles
CREATE POLICY "Profiles are readable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = user_id OR is_admin());

-- Freelancer Details
CREATE POLICY "Freelancer details are readable by everyone" ON freelancer_details FOR SELECT USING (true);
CREATE POLICY "Users can update own freelancer details" ON freelancer_details FOR ALL USING (auth.uid() = profile_id OR is_admin());

-- Categories & Skills
CREATE POLICY "Categories are readable by everyone" ON categories FOR SELECT USING (true);
CREATE POLICY "Skills are readable by everyone" ON skills FOR SELECT USING (true);
CREATE POLICY "Admins manage categories" ON categories FOR ALL USING (is_admin());
CREATE POLICY "Admins manage skills" ON skills FOR ALL USING (is_admin());

-- User Skills
CREATE POLICY "User skills are readable by everyone" ON user_skills FOR SELECT USING (true);
CREATE POLICY "Users can manage own skills" ON user_skills FOR ALL USING (auth.uid() = profile_id OR is_admin());

-- Jobs
CREATE POLICY "Jobs are readable by everyone if approved or owned" ON jobs FOR SELECT USING (approved_by_admin = true OR auth.uid() = client_id OR is_admin());
CREATE POLICY "Clients can create jobs" ON jobs FOR INSERT WITH CHECK (auth.uid() = client_id AND (SELECT active_role FROM users WHERE id = auth.uid()) = 'client');
CREATE POLICY "Clients can update own jobs" ON jobs FOR UPDATE USING (auth.uid() = client_id OR is_admin());
CREATE POLICY "Clients can delete own jobs" ON jobs FOR DELETE USING (auth.uid() = client_id OR is_admin());

-- Job Skills
CREATE POLICY "Job skills are readable by everyone" ON job_skills FOR SELECT USING (true);
CREATE POLICY "Clients can manage skills for own jobs" ON job_skills FOR ALL USING ((SELECT client_id FROM jobs WHERE id = job_skills.job_id) = auth.uid() OR is_admin());

-- Applications
CREATE POLICY "Freelancers can view own apps, clients view apps for their jobs" ON applications FOR SELECT USING (auth.uid() = freelancer_id OR (SELECT client_id FROM jobs WHERE id = applications.job_id) = auth.uid() OR is_admin());
CREATE POLICY "Freelancers can apply" ON applications FOR INSERT WITH CHECK (auth.uid() = freelancer_id AND (SELECT active_role FROM users WHERE id = auth.uid()) = 'freelancer');
CREATE POLICY "Freelancers can update own apps" ON applications FOR UPDATE USING (auth.uid() = freelancer_id);

-- Contracts
CREATE POLICY "Participants can view contracts" ON contracts FOR SELECT USING (auth.uid() IN (client_id, freelancer_id) OR is_admin());
CREATE POLICY "Only admins or system can create contracts directly" ON contracts FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Participants can update contracts" ON contracts FOR UPDATE USING (auth.uid() IN (client_id, freelancer_id) OR is_admin());

-- Messages
CREATE POLICY "Participants can view messages" ON messages FOR SELECT USING (auth.uid() IN (sender_id, receiver_id) OR is_admin());
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Notifications
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- Reviews
CREATE POLICY "Reviews are readable by everyone" ON reviews FOR SELECT USING (true);
CREATE POLICY "Participants can leave reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "Users can update own reviews" ON reviews FOR UPDATE USING (auth.uid() = reviewer_id OR is_admin());

-- Admin Users
CREATE POLICY "Admins can view admin_users" ON admin_users FOR SELECT USING (is_admin());
CREATE POLICY "Super admins can manage admin_users" ON admin_users FOR ALL USING ((SELECT role FROM admin_users WHERE user_id = auth.uid()) = 'super_admin');

-- System Logs & Archives
CREATE POLICY "Admins can view logs" ON system_logs FOR SELECT USING (is_admin());
CREATE POLICY "Admins can view user archives" ON archives_deleted_users FOR SELECT USING (is_admin());
CREATE POLICY "Admins can view post archives" ON archives_deleted_posts FOR SELECT USING (is_admin());


-- ==========================================
-- 6. SEED DATA (CATEGORIES & SKILLS)
-- ==========================================

WITH cat_inserts AS (
    INSERT INTO categories (name) VALUES
    ('Programming & Development'),
    ('Writing & Translation'),
    ('Design & Art'),
    ('Administrative & Secretarial'),
    ('Sales & Marketing'),
    ('Engineering & Architecture'),
    ('Business & Finance'),
    ('Education & Training'),
    ('Legal')
    ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
    RETURNING id, name
),
skill_data(category_name, skill_name) AS (
    VALUES
    ('Programming & Development', 'Web Developers'), ('Programming & Development', 'Software Developers'), ('Programming & Development', 'PHP Developers'), ('Programming & Development', 'WordPress Experts'), ('Programming & Development', 'JavaScript Developers'), ('Programming & Development', 'HTML Developers'), ('Programming & Development', 'Designers'), ('Programming & Development', 'CSS Developers'), ('Programming & Development', 'Web Designers'), ('Programming & Development', 'MySQL Developers'), ('Programming & Development', 'Java Developers'), ('Programming & Development', 'jQuery Developers'), ('Programming & Development', 'SQL Developers'), ('Programming & Development', 'Computer Programmers'), ('Programming & Development', 'App Developers'), ('Programming & Development', 'Front End Developers'), ('Programming & Development', 'Python Developers'), ('Programming & Development', 'C# Developers'), ('Programming & Development', 'Management Experts'), ('Programming & Development', 'C Developers'),
    ('Writing & Translation', 'Freelance Writers'), ('Writing & Translation', 'Data Entry Experts'), ('Writing & Translation', 'English Language Experts'), ('Writing & Translation', 'Typists'), ('Writing & Translation', 'Content Writers'), ('Writing & Translation', 'Article Writers'), ('Writing & Translation', 'Translators'), ('Writing & Translation', 'Blog Writing Services'), ('Writing & Translation', 'Editors'), ('Writing & Translation', 'Data Managers'), ('Writing & Translation', 'Proofreaders'), ('Writing & Translation', 'Researchers'), ('Writing & Translation', 'Microsoft Word Experts'), ('Writing & Translation', 'Copywriters'), ('Writing & Translation', 'Creative Writers'), ('Writing & Translation', 'Microsoft Developers'), ('Writing & Translation', 'Marketers'), ('Writing & Translation', 'News Writers'), ('Writing & Translation', 'Newsletters'), ('Writing & Translation', 'Journalists'),
    ('Design & Art', 'Designers'), ('Design & Art', 'Graphic Designers'), ('Design & Art', 'Logo Designers'), ('Design & Art', 'Adobe Photoshop Designers'), ('Design & Art', 'Editors'), ('Design & Art', 'Business Card Designers'), ('Design & Art', 'Illustrators'), ('Design & Art', 'Poster Designers'), ('Design & Art', 'Creative Designers'), ('Design & Art', 'Banner Ad Designers'), ('Design & Art', 'Brochure Designers'), ('Design & Art', 'Adobe Illustrator Experts'), ('Design & Art', 'Photo Editors'), ('Design & Art', 'Flyer Designers'), ('Design & Art', 'Artists'), ('Design & Art', '3D Designers'), ('Design & Art', 'Video Editors'), ('Design & Art', 'Web Designers'), ('Design & Art', 'Photographers'), ('Design & Art', 'Animators'),
    ('Administrative & Secretarial', 'Data Entry Experts'), ('Administrative & Secretarial', 'Data Managers'), ('Administrative & Secretarial', 'Microsoft Developers'), ('Administrative & Secretarial', 'Virtual Assistants'), ('Administrative & Secretarial', 'Typists'), ('Administrative & Secretarial', 'Microsoft Word Experts'), ('Administrative & Secretarial', 'Researchers'), ('Administrative & Secretarial', 'Microsoft Excel Experts'), ('Administrative & Secretarial', 'Management Experts'), ('Administrative & Secretarial', 'Customer Service Representatives'), ('Administrative & Secretarial', 'Administrative Assistant'), ('Administrative & Secretarial', 'Copy and Paste Experts'), ('Administrative & Secretarial', 'Freelance Writers'), ('Administrative & Secretarial', 'Office Assistants'), ('Administrative & Secretarial', 'PowerPoint Experts'), ('Administrative & Secretarial', 'Transcriptionists'), ('Administrative & Secretarial', 'Marketers'), ('Administrative & Secretarial', 'English Language Experts'), ('Administrative & Secretarial', 'Accountants'), ('Administrative & Secretarial', 'Editors'),
    ('Sales & Marketing', 'Marketers'), ('Sales & Marketing', 'Social Media Marketers'), ('Sales & Marketing', 'Sales Experts'), ('Sales & Marketing', 'Management Experts'), ('Sales & Marketing', 'Digital Marketing Services'), ('Sales & Marketing', 'Facebook Advertising'), ('Sales & Marketing', 'SEO Experts'), ('Sales & Marketing', 'Advertising Consultants'), ('Sales & Marketing', 'Lead Generation Services'), ('Sales & Marketing', 'Content Writers'), ('Sales & Marketing', 'Keyword Researchers'), ('Sales & Marketing', 'Data Entry Experts'), ('Sales & Marketing', 'Email Marketers'), ('Sales & Marketing', 'Researchers'), ('Sales & Marketing', 'Instagram Marketers'), ('Sales & Marketing', 'Analytics Experts'), ('Sales & Marketing', 'Freelance Writers'), ('Sales & Marketing', 'Designers'), ('Sales & Marketing', 'Search Engine Marketers'), ('Sales & Marketing', 'Customer Service Representatives'),
    ('Engineering & Architecture', 'Designers'), ('Engineering & Architecture', '3D Designers'), ('Engineering & Architecture', '3D Modelers'), ('Engineering & Architecture', 'Mechanical Engineers'), ('Engineering & Architecture', 'Drawing Artists'), ('Engineering & Architecture', 'AutoCAD Designers'), ('Engineering & Architecture', 'Architects'), ('Engineering & Architecture', '2D Designers'), ('Engineering & Architecture', 'Drafters'), ('Engineering & Architecture', '3D Rendering Experts'), ('Engineering & Architecture', 'SolidWorks Designers'), ('Engineering & Architecture', 'Interior Designers'), ('Engineering & Architecture', 'Construction Experts'), ('Engineering & Architecture', 'Google SketchUp Experts'), ('Engineering & Architecture', 'Civil Engineers'), ('Engineering & Architecture', 'Software Developers'), ('Engineering & Architecture', 'Revit Designers'), ('Engineering & Architecture', '3Ds Max Designers'), ('Engineering & Architecture', 'Adobe Photoshop Designers'), ('Engineering & Architecture', 'Analytics Experts'),
    ('Business & Finance', 'Accountants'), ('Business & Finance', 'Data Entry Experts'), ('Business & Finance', 'Management Experts'), ('Business & Finance', 'Financial Analysts'), ('Business & Finance', 'Analytics Experts'), ('Business & Finance', 'Data Managers'), ('Business & Finance', 'Bookkeepers'), ('Business & Finance', 'Microsoft Excel Experts'), ('Business & Finance', 'QuickBooks Consultants'), ('Business & Finance', 'Payroll Services'), ('Business & Finance', 'Microsoft Developers'), ('Business & Finance', 'Researchers'), ('Business & Finance', 'Marketers'), ('Business & Finance', 'Data Analysts'), ('Business & Finance', 'Freelance Writers'), ('Business & Finance', 'Business Consultants'), ('Business & Finance', 'Financial Planners'), ('Business & Finance', 'Project Managers'), ('Business & Finance', 'Business Planners'), ('Business & Finance', 'Sales Experts'),
    ('Education & Training', 'Freelance Writers'), ('Education & Training', 'Trainers'), ('Education & Training', 'Tutors'), ('Education & Training', 'Mathematics Experts'), ('Education & Training', 'English Language Experts'), ('Education & Training', 'Data Entry Experts'), ('Education & Training', 'Data Managers'), ('Education & Training', 'Mathematics Tutors'), ('Education & Training', 'Content Writers'), ('Education & Training', 'English Teachers'), ('Education & Training', 'Educational Consultants'), ('Education & Training', 'Algebra Tutors'), ('Education & Training', 'Science Teachers'), ('Education & Training', 'Science Consultants'), ('Education & Training', 'Typists'), ('Education & Training', 'Designers'), ('Education & Training', 'Researchers'), ('Education & Training', 'Calculus Tutors'), ('Education & Training', 'Management Experts'), ('Education & Training', 'Mental Health Consultants'),
    ('Legal', 'Legal Advisors'), ('Legal', 'Drafters'), ('Legal', 'Freelance Writers'), ('Legal', 'Researchers'), ('Legal', 'Legal Researchers'), ('Legal', 'Data Entry Experts'), ('Legal', 'Legal Assistants'), ('Legal', 'Legal Documents Services'), ('Legal', 'Paralegal Services'), ('Legal', 'Litigation Lawyers'), ('Legal', 'Business Consultants'), ('Legal', 'Typists'), ('Legal', 'Legal Writers'), ('Legal', 'Employment Contract Lawyers'), ('Legal', 'Management Experts'), ('Legal', 'English Language Experts'), ('Legal', 'Service Contract Specialists'), ('Legal', 'Contract Managers'), ('Legal', 'Business Contract Lawyers'), ('Legal', 'Patent Attorneys')
)
INSERT INTO skills (category_id, name)
SELECT c.id, sd.skill_name
FROM skill_data sd
JOIN cat_inserts c ON c.name = sd.category_name
ON CONFLICT (category_id, name) DO NOTHING;


-- ==========================================
-- 7. STORAGE BUCKETS & POLICIES
-- ==========================================

-- Insert buckets (Assuming insertion into storage.buckets works for the environment)
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('avatars', 'avatars', true),
  ('valid-ids', 'valid-ids', false),
  ('portfolios', 'portfolios', true),
  ('message-attachments', 'message-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
-- Avatars
DROP POLICY IF EXISTS "Avatar images are publicly accessible." ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own avatars." ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatars." ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatars." ON storage.objects;
CREATE POLICY "Avatar images are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload their own avatars." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update their own avatars." ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete their own avatars." ON storage.objects FOR DELETE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Valid IDs
DROP POLICY IF EXISTS "Admins can view valid IDs." ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own IDs." ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own IDs." ON storage.objects;
CREATE POLICY "Admins can view valid IDs." ON storage.objects FOR SELECT USING (bucket_id = 'valid-ids' AND is_admin());
CREATE POLICY "Users can upload their own IDs." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'valid-ids' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete their own IDs." ON storage.objects FOR DELETE USING (bucket_id = 'valid-ids' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Portfolios
DROP POLICY IF EXISTS "Portfolio files are publicly accessible." ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own portfolio files." ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own portfolio files." ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own portfolio files." ON storage.objects;
CREATE POLICY "Portfolio files are publicly accessible." ON storage.objects FOR SELECT USING (bucket_id = 'portfolios');
CREATE POLICY "Users can upload their own portfolio files." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'portfolios' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update their own portfolio files." ON storage.objects FOR UPDATE USING (bucket_id = 'portfolios' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete their own portfolio files." ON storage.objects FOR DELETE USING (bucket_id = 'portfolios' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Message Attachments
DROP POLICY IF EXISTS "Users can view message attachments." ON storage.objects;
DROP POLICY IF EXISTS "Users can upload message attachments." ON storage.objects;
CREATE POLICY "Users can view message attachments." ON storage.objects FOR SELECT USING (bucket_id = 'message-attachments' AND auth.role() = 'authenticated');
CREATE POLICY "Users can upload message attachments." ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'message-attachments' AND auth.role() = 'authenticated');

-- Ensure message-attachments bucket exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('message-attachments', 'message-attachments', false) 
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 7. REALTIME SETUP
-- ==========================================

-- Ensure realtime is enabled for messages and notifications
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime;
COMMIT;
ALTER PUBLICATION supabase_realtime ADD TABLE messages, notifications;

