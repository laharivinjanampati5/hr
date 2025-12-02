/*
# POWERGRID IDP Management Platform - Database Schema

## Overview
This migration creates the complete database schema for the IDP Management Platform,
including employee profiles, competencies, roles, 9-box matrix tracking, development
resources, and IDP plans.

## Tables Created

### 1. employees
Stores core employee information and performance data.
- id (uuid, primary key)
- employee_id (text, unique) - Employee identifier
- first_name (text)
- last_name (text)
- email (text, unique)
- department (text)
- position (text)
- hire_date (date)
- performance_rating (numeric) - Latest performance rating (1-5)
- potential_rating (numeric) - Potential rating (1-5)
- adc_score (numeric) - Assessment Development Centre score
- career_aspirations (text)
- work_experience (jsonb) - Array of work history
- created_at (timestamptz)
- updated_at (timestamptz)

### 2. competencies
Master list of all competencies in the organization.
- id (uuid, primary key)
- name (text, unique)
- category (text) - e.g., 'Leadership', 'Technical', 'Functional'
- description (text)
- created_at (timestamptz)

### 3. employee_competencies
Junction table linking employees to their current competencies.
- id (uuid, primary key)
- employee_id (uuid, references employees)
- competency_id (uuid, references competencies)
- proficiency_level (numeric) - Current proficiency (1-5)
- last_assessed (date)
- created_at (timestamptz)

### 4. roles
Target leadership roles with success profiles.
- id (uuid, primary key)
- title (text, unique)
- level (text) - e.g., 'Manager', 'Senior Manager', 'Director'
- department (text)
- description (text)
- min_experience_years (integer)
- created_at (timestamptz)

### 5. role_competencies
Required competencies for each role.
- id (uuid, primary key)
- role_id (uuid, references roles)
- competency_id (uuid, references competencies)
- required_level (numeric) - Required proficiency level (1-5)
- is_critical (boolean) - Whether this competency is critical for the role
- created_at (timestamptz)

### 6. nine_box_positions
Tracks employee positions in the 9-box matrix over time.
- id (uuid, primary key)
- employee_id (uuid, references employees)
- performance_level (integer) - 1-3 (Low, Medium, High)
- potential_level (integer) - 1-3 (Low, Medium, High)
- assessment_date (date)
- notes (text)
- created_at (timestamptz)

### 7. development_resources
Catalog of available development opportunities.
- id (uuid, primary key)
- title (text)
- type (text) - 'Training', 'Job Rotation', 'Project', 'Mentorship', 'External Course'
- description (text)
- duration_weeks (integer)
- provider (text)
- cost (numeric)
- availability (text) - 'Available', 'Limited', 'On Request'
- competencies_addressed (jsonb) - Array of competency IDs
- created_at (timestamptz)

### 8. idp_plans
Individual Development Plans for employees.
- id (uuid, primary key)
- employee_id (uuid, references employees)
- target_role_id (uuid, references roles)
- status (text) - 'Draft', 'Active', 'Completed', 'On Hold'
- start_date (date)
- target_completion_date (date)
- overall_progress (numeric) - Percentage 0-100
- created_by (text)
- created_at (timestamptz)
- updated_at (timestamptz)

### 9. idp_activities
Specific development activities within each IDP.
- id (uuid, primary key)
- idp_plan_id (uuid, references idp_plans)
- resource_id (uuid, references development_resources)
- competency_id (uuid, references competencies)
- title (text)
- description (text)
- priority (integer) - 1-5 (1 = highest)
- status (text) - 'Not Started', 'In Progress', 'Completed', 'Cancelled'
- start_date (date)
- completion_date (date)
- impact_rating (numeric) - Expected/actual impact (1-5)
- notes (text)
- created_at (timestamptz)
- updated_at (timestamptz)

## Security
- No RLS enabled - this is an internal HR admin tool
- All tables are accessible to authenticated users
- Future enhancement: Add role-based access control if needed

## Indexes
- Created indexes on foreign keys for performance
- Created indexes on frequently queried fields (employee_id, email, status)
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text UNIQUE NOT NULL,
  department text,
  position text,
  hire_date date,
  performance_rating numeric CHECK (performance_rating >= 1 AND performance_rating <= 5),
  potential_rating numeric CHECK (potential_rating >= 1 AND potential_rating <= 5),
  adc_score numeric,
  career_aspirations text,
  work_experience jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create competencies table
CREATE TABLE IF NOT EXISTS competencies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text UNIQUE NOT NULL,
  category text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create employee_competencies junction table
CREATE TABLE IF NOT EXISTS employee_competencies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  competency_id uuid REFERENCES competencies(id) ON DELETE CASCADE,
  proficiency_level numeric NOT NULL CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
  last_assessed date,
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, competency_id)
);

-- Create roles table
CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text UNIQUE NOT NULL,
  level text NOT NULL,
  department text,
  description text,
  min_experience_years integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create role_competencies junction table
CREATE TABLE IF NOT EXISTS role_competencies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_id uuid REFERENCES roles(id) ON DELETE CASCADE,
  competency_id uuid REFERENCES competencies(id) ON DELETE CASCADE,
  required_level numeric NOT NULL CHECK (required_level >= 1 AND required_level <= 5),
  is_critical boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(role_id, competency_id)
);

-- Create nine_box_positions table
CREATE TABLE IF NOT EXISTS nine_box_positions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  performance_level integer NOT NULL CHECK (performance_level >= 1 AND performance_level <= 3),
  potential_level integer NOT NULL CHECK (potential_level >= 1 AND potential_level <= 3),
  assessment_date date NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create development_resources table
CREATE TABLE IF NOT EXISTS development_resources (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  type text NOT NULL,
  description text,
  duration_weeks integer,
  provider text,
  cost numeric DEFAULT 0,
  availability text DEFAULT 'Available',
  competencies_addressed jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create idp_plans table
CREATE TABLE IF NOT EXISTS idp_plans (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  target_role_id uuid REFERENCES roles(id) ON DELETE SET NULL,
  status text DEFAULT 'Draft',
  start_date date,
  target_completion_date date,
  overall_progress numeric DEFAULT 0 CHECK (overall_progress >= 0 AND overall_progress <= 100),
  created_by text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create idp_activities table
CREATE TABLE IF NOT EXISTS idp_activities (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  idp_plan_id uuid REFERENCES idp_plans(id) ON DELETE CASCADE,
  resource_id uuid REFERENCES development_resources(id) ON DELETE SET NULL,
  competency_id uuid REFERENCES competencies(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  priority integer DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
  status text DEFAULT 'Not Started',
  start_date date,
  completion_date date,
  impact_rating numeric CHECK (impact_rating >= 1 AND impact_rating <= 5),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_employees_employee_id ON employees(employee_id);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_department ON employees(department);
CREATE INDEX idx_employee_competencies_employee ON employee_competencies(employee_id);
CREATE INDEX idx_employee_competencies_competency ON employee_competencies(competency_id);
CREATE INDEX idx_role_competencies_role ON role_competencies(role_id);
CREATE INDEX idx_role_competencies_competency ON role_competencies(competency_id);
CREATE INDEX idx_nine_box_employee ON nine_box_positions(employee_id);
CREATE INDEX idx_nine_box_date ON nine_box_positions(assessment_date DESC);
CREATE INDEX idx_idp_plans_employee ON idp_plans(employee_id);
CREATE INDEX idx_idp_plans_status ON idp_plans(status);
CREATE INDEX idx_idp_activities_plan ON idp_activities(idp_plan_id);
CREATE INDEX idx_idp_activities_status ON idp_activities(status);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_idp_plans_updated_at BEFORE UPDATE ON idp_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_idp_activities_updated_at BEFORE UPDATE ON idp_activities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample competencies
INSERT INTO competencies (name, category, description) VALUES
  ('Strategic Thinking', 'Leadership', 'Ability to think strategically and develop long-term plans'),
  ('Team Leadership', 'Leadership', 'Leading and motivating teams effectively'),
  ('Change Management', 'Leadership', 'Managing organizational change and transformation'),
  ('Financial Acumen', 'Functional', 'Understanding financial statements and business metrics'),
  ('Project Management', 'Functional', 'Planning and executing projects successfully'),
  ('Data Analysis', 'Technical', 'Analyzing data to derive insights'),
  ('Communication', 'Leadership', 'Effective verbal and written communication'),
  ('Stakeholder Management', 'Leadership', 'Managing relationships with key stakeholders'),
  ('Problem Solving', 'Functional', 'Identifying and solving complex problems'),
  ('Innovation', 'Leadership', 'Driving innovation and creative solutions');

-- Insert sample roles
INSERT INTO roles (title, level, department, description, min_experience_years) VALUES
  ('Senior Manager - Operations', 'Senior Manager', 'Operations', 'Lead operational excellence initiatives across multiple teams', 8),
  ('Director - Finance', 'Director', 'Finance', 'Oversee financial planning and analysis for the organization', 10),
  ('VP - Human Resources', 'Vice President', 'HR', 'Strategic leadership of all HR functions', 12),
  ('General Manager - Regional', 'General Manager', 'Operations', 'Full P&L responsibility for regional operations', 15);

-- Insert sample development resources
INSERT INTO development_resources (title, type, description, duration_weeks, provider, cost, availability) VALUES
  ('Leadership Excellence Program', 'Training', 'Comprehensive leadership development program', 12, 'Internal L&D', 0, 'Available'),
  ('Financial Management for Leaders', 'Training', 'Advanced financial management training', 8, 'External Provider', 5000, 'Available'),
  ('Strategic Planning Workshop', 'Training', 'Interactive workshop on strategic planning', 2, 'Internal L&D', 0, 'Available'),
  ('Cross-Functional Project Lead', 'Project', 'Lead a cross-functional strategic initiative', 26, 'Internal', 0, 'Limited'),
  ('Regional Operations Rotation', 'Job Rotation', 'Rotation through regional operations role', 52, 'Internal', 0, 'On Request'),
  ('Executive Mentorship Program', 'Mentorship', 'One-on-one mentorship with senior executive', 26, 'Internal', 0, 'Limited'),
  ('Change Management Certification', 'External Course', 'Professional certification in change management', 16, 'External Provider', 3500, 'Available'),
  ('Data Analytics Bootcamp', 'Training', 'Intensive data analytics training', 6, 'External Provider', 2500, 'Available');