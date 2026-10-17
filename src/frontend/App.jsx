import React, { useEffect, useState } from 'react';
import { Text, Heading, Stack, Spinner, SectionMessage, Lozenge, Inline } from '@forge/react';
import { view, requestJira } from '@forge/bridge';
import { calculateAge, getAgeAppearance } from '../utils';

const getDueDateInfo = (dueDate, status) => {
  if (!dueDate) {
    return { label: 'No due date set', appearance: 'default' };
  }

  if (status?.statusCategory?.key === 'done') {
    return { label: 'Completed', appearance: 'success' };
  }

  const due = new Date(`${dueDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (days < 0) {
    const overdueDays = Math.abs(days);
    return {
      label: `${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue`,
      appearance: 'removed',
    };
  }

  if (days === 0) {
    return { label: 'Due today', appearance: 'inprogress' };
  }

  return {
    label: `Due in ${days} day${days === 1 ? '' : 's'}`,
    appearance: 'success',
  };
};

export const App = () => {
  const [age, setAge] = useState(null);
  const [createdDate, setCreatedDate] = useState(null);
  const [dueDate, setDueDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIssueAge = async () => {
      try {
        // Get the current issue context from the Forge view
        const context = await view.getContext();
        const issueKey = context.extension.issue.key;

        // Fetch the "created" due Date and status fields from the Jira REST API.
        // Using requestJira on the frontend is simpler than routing through a resolver
        // and automatically handles authentication via the user's session.
        // created returns an ISO 8601 timestamp
        // Ex: "created": "2021-01-17T12:34:00.000+0000"
        const response = await requestJira(`/rest/api/3/issue/${issueKey}?fields=created,duedate,status`);
        const data = await response.json();

        // Store the raw created date and the computed age
        setCreatedDate(data.fields.created);
        setAge(calculateAge(data.fields.created));
        setDueDate(data.fields.duedate);
        setStatus(data.fields.status);
      } catch (err) {
        console.error('Failed to fetch issue age:', err);
        setError('Unable to retrieve issue creation date.');
      }
    };

    fetchIssueAge();
  }, []);

  // Show a spinner while the data is loading
  if (!age && !error) {
    return <Spinner label="Loading issue age..." />;
  }

  // Show an error message if the API call failed
  if (error) {
    return (
      <SectionMessage appearance="error" title="Error">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }

  // Format the created date into a readable locale string
  const formattedDate = new Date(createdDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const dueDateInfo = getDueDateInfo(dueDate, status);

  return (
    <Stack space="space.100">
      <Inline space="space.100" alignBlock="center">
        <Lozenge appearance={getAgeAppearance(age.days)} isBold={true} maxWidth={200}>
          {age.days} days {age.hours} hours
        </Lozenge>
      </Inline>
      <Stack space="space.050">
        <Text>
          Due date: {dueDate ? new Date(`${dueDate}T00:00:00`).toLocaleDateString() : 'Not set'}
        </Text>
        <Inline space="space.100" alignBlock="center">
          <Text>Status:</Text>
          <Lozenge appearance={dueDateInfo.appearance} isBold>
            {dueDateInfo.label}
          </Lozenge>
        </Inline>
      </Stack>
    </Stack>
  );
};