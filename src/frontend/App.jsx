import React, { useEffect, useState } from 'react';
import { Text, Heading, Stack, Spinner, SectionMessage, Lozenge, Inline } from '@forge/react';
import { view, requestJira } from '@forge/bridge';
import { calculateAge, getAgeAppearance } from '../utils';

export const App = () => {
  const [age, setAge] = useState(null);
  const [createdDate, setCreatedDate] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIssueAge = async () => {
      try {
        // Get the current issue context from the Forge view
        const context = await view.getContext();
        const issueKey = context.extension.issue.key;

        // Fetch only the "created" field from the Jira REST API.
        // Using requestJira on the frontend is simpler than routing through a resolver
        // and automatically handles authentication via the user's session.
        const response = await requestJira(`/rest/api/3/issue/${issueKey}?fields=created`);
        const data = await response.json();

        // Store the raw created date and the computed age
        setCreatedDate(data.fields.created);
        setAge(calculateAge(data.fields.created));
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

  return (
    <Stack space="space.100">
      {/* <Heading as="h5">Issue Age</Heading> */}

      <Inline space="space.100" alignBlock="center">
        <Lozenge appearance={getAgeAppearance(age.days)}>
          {age.days} days {age.hours} hours
        </Lozenge>
      </Inline>

      <Text>Created: {formattedDate}</Text>
    </Stack>
  );
};