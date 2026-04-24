import React from 'react';
import { useParams } from 'react-router-dom';
import InterviewRunner from '../components/interview/InterviewRunner';
import { useAuthContext } from '../context/AuthContext';
import { useCandidateAuthContext } from '../context/CandidateAuthContext';

export function InterviewRoom({ role }) {
  const { id } = useParams();

  return (
    <div className="h-screen w-screen m-0 p-0 overflow-hidden">
      <InterviewRunner interviewId={id} role={role} />
    </div>
  );
}
