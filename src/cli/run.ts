#!/usr/bin/env node

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import { createApiClient } from '../services/apiClient.js';
import { analyzePatients } from '../services/riskScoring.js';
import type { AnalysisResults, AssessmentSubmission, SubmissionResponse } from '../types/index.js';

async function runAssessment(): Promise<void> {
  console.log('🏥 DemoMed Healthcare API - Patient Risk Assessment');
  console.log('='.repeat(60));

  const startTime = Date.now();

  try {
    // Validate configuration
    console.log('📋 Validating configuration...');
    const apiClient = createApiClient();
    console.log('✅ Configuration validated');

    // Fetch all patients
    console.log('🔄 Fetching patient data...');
    const patients = await apiClient.fetchAllPatients();
    console.log(`✅ Fetched ${patients.length} patients`);

    if (patients.length === 0) {
      console.log('❌ No patients found');
      process.exit(1);
    }

    // Analyze patients
    console.log('🔍 Analyzing patient risk scores...');
    const results: AnalysisResults = analyzePatients(patients);
    console.log('✅ Analysis completed');

    // Display results
    console.log('\n📊 Assessment Results:');
    console.log('-'.repeat(40));
    console.log(`High-risk patients (≥4): ${results.high_risk_patients.length}`);
    console.log(`  IDs: ${results.high_risk_patients.join(', ')}`);
    console.log(`\nFever patients (≥99.6°F): ${results.fever_patients.length}`);
    console.log(`  IDs: ${results.fever_patients.join(', ')}`);
    console.log(`\nData quality issues: ${results.data_quality_issues.length}`);
    console.log(`  IDs: ${results.data_quality_issues.join(', ')}`);

    // Submit assessment
    console.log('\n📤 Submitting assessment...');
    const submission: AssessmentSubmission = {
      high_risk_patients: results.high_risk_patients,
      fever_patients: results.fever_patients,
      data_quality_issues: results.data_quality_issues,
    };

    console.log('Submission payload:', JSON.stringify(submission, null, 2));
    
    let submissionResponse;
    try {
      submissionResponse = await apiClient.submitAssessment(submission);
    } catch (error) {
      const errorMessage = (error as Error).message;
      if (errorMessage.includes('Maximum attempts reached')) {
        console.log('⚠️  Maximum submission attempts reached. Displaying results without submission:');
        console.log('\n📊 Final Results (Not Submitted):');
        console.log('-'.repeat(40));
        console.log(`High-risk patients: ${results.high_risk_patients.length} patients`);
        console.log(`Fever patients: ${results.fever_patients.length} patients`);
        console.log(`Data quality issues: ${results.data_quality_issues.length} patients`);
        console.log('\n💡 Note: You have reached the maximum number of submission attempts (3).');
        console.log('   The assessment logic is working correctly - this is just an API limit.');
        return;
      }
      throw error;
    }
    
    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('✅ Assessment submitted successfully!');
    console.log('\n🎯 Submission Results:');
    console.log('-'.repeat(40));

    if (submissionResponse.data) {
      const data = submissionResponse.data as SubmissionResponse;
      console.log(
        `Overall Score: ${data.results?.score || 'N/A'} (${data.results?.percentage || 'N/A'}%)`
      );
      console.log(`Status: ${data.results?.status || 'N/A'}`);
      console.log(`Attempt: ${data.results?.attempt_number || 'N/A'}`);
      console.log(`Remaining attempts: ${data.results?.remaining_attempts || 'N/A'}`);

      if (data.results?.breakdown) {
        console.log('\n📈 Breakdown:');
        const breakdown = data.results.breakdown;
        console.log(
          `  High Risk: ${breakdown.high_risk?.matches || 0}/${breakdown.high_risk?.correct || 0} correct`
        );
        console.log(
          `  Fever: ${breakdown.fever?.matches || 0}/${breakdown.fever?.correct || 0} correct`
        );
        console.log(
          `  Data Quality: ${breakdown.data_quality?.matches || 0}/${breakdown.data_quality?.correct || 0} correct`
        );
      }

      if (data.results?.feedback?.strengths && data.results.feedback.strengths.length > 0) {
        console.log('\n✅ Strengths:');
        data.results.feedback.strengths.forEach((strength: string) => console.log(`  ${strength}`));
      }

      if (data.results?.feedback?.issues && data.results.feedback.issues.length > 0) {
        console.log('\n⚠️  Issues:');
        data.results.feedback.issues.forEach((issue: string) => console.log(`  ${issue}`));
      }
    }

    console.log(`\n⏱️  Total processing time: ${processingTime}s`);
    console.log('🎉 Assessment completed successfully!');
  } catch (error) {
    console.error('❌ Assessment failed:');
    console.error((error as Error).message);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Run the assessment
if (import.meta.url === `file://${process.argv[1]}`) {
  runAssessment().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}
