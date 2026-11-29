alter table residents
  add constraint contact_no_format
  check (contact_no is null or contact_no ~ '^09[0-9]{9}$');