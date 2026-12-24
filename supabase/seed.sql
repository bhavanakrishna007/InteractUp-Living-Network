-- Optional, visibly fictional test data. Do not use as official records.
insert into public.announcements(title,category,body,published) values
('Living Network test announcement','Demo','A sample announcement created to test the database-backed Dispatch.',true);
insert into public.events(title,description,starts_at,published,registration_open) values
('Demo peer-learning workshop','A fictional event to test registration.',now()+interval '7 days',true,true);
insert into public.tasks(title,description) values
('Demo: prepare a discussion prompt','A fictional assignment for testing the team workspace.');
