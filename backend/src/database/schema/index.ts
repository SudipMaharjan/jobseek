import * as application from './application.schema';
import * as job from './job.schema';
import * as user from './user.schema';
import * as company from './company.schema';
import * as applicationStatusHistory from './applicationStatusHistory.schema';
import * as savedJob from './savedJobs.schema';

export const databaseSchema = {
  ...application,
  ...job,
  ...user,
  ...company,
  ...applicationStatusHistory,
  ...savedJob,
};
