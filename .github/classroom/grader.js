const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class TaskManagerGrader {
  constructor() {
    this.results = { 
      tests: [],
      summary: {},
      feedback: []
    };
    this.totalScore = 0;
    this.maxScore = 100;
  }

  addTest(name, score, max, details = '') {
    const percentage = (score / max) * 100;
    const competent = percentage >= 60;
    
    this.results.tests.push({ 
      name, 
      score, 
      max, 
      details,
      competent,
      percentage: percentage.toFixed(1)
    });
    this.totalScore += score;
  }

  runCommand(cmd, args = []) {
    try {
      const result = spawnSync(cmd, args, { 
        encoding: 'utf8',
        timeout: 15000,
        cwd: process.cwd()
      });
      return { 
        success: result.status === 0,
        output: result.stdout,
        error: result.stderr,
        code: result.status
      };
    } catch (error) {
      return { 
        success: false, 
        output: '', 
        error: error.message,
        code: -1
      };
    }
  }

  async testDatabaseSetup() {
    console.log('🗄️ Testing database setup...');
    
    try {
      // Check if db.js can be executed without syntax errors
      const dbCheck = this.runCommand('node', ['-e', `require('./db.js'); console.log('DB_LOADED')`]);
      
      if (!dbCheck.success) {
        this.addTest('Database Setup', 0, 10, 'Database file has syntax errors');
        return false;
      }

      // Test if table creation works
      const tableTest = `
        const db = require('./db.js');
        const tasks = db.getAllTasks();
        console.log('TABLE_WORKS');
      `;
      
      fs.writeFileSync('table-test.js', tableTest);
      const result = this.runCommand('node', ['table-test.js']);
      fs.unlinkSync('table-test.js');

      if (result.success && result.output.includes('TABLE_WORKS')) {
        this.addTest('Database Setup', 10, 10, 'Database table created successfully');
        return true;
      } else {
        this.addTest('Database Setup', 5, 10, 'Database may not be properly initialized');
        return false;
      }
    } catch (error) {
      this.addTest('Database Setup', 0, 10, `Database setup failed: ${error.message}`);
      return false;
    }
  }

  async testAddTask() {
    console.log('➕ Testing add task functionality...');
    
    try {
      // Test adding a task via CLI
      const result = this.runCommand('node', ['index.js', 'add', 'Grader Test Task 1']);
      
      if (result.success) {
        // Verify task was actually added to database
        const verifyScript = `
          const db = require('./db.js');
          const tasks = db.getAllTasks();
          const testTask = tasks.find(t => t.title === 'Grader Test Task 1');
          if (testTask) {
            console.log('TASK_ADDED:' + testTask.id);
          } else {
            console.log('TASK_NOT_FOUND');
          }
        `;
        
        fs.writeFileSync('verify-add.js', verifyScript);
        const verify = this.runCommand('node', ['verify-add.js']);
        fs.unlinkSync('verify-add.js');

        if (verify.output.includes('TASK_ADDED')) {
          const taskId = verify.output.split('TASK_ADDED:')[1];
          this.addTest('Add Task Functionality', 10, 10, 'Tasks can be added via CLI and persist in database');
          return taskId.trim();
        } else {
          this.addTest('Add Task Functionality', 5, 10, 'CLI command works but task not found in database');
          return null;
        }
      } else {
        this.addTest('Add Task Functionality', 0, 10, 'Add command failed to execute');
        return null;
      }
    } catch (error) {
      this.addTest('Add Task Functionality', 0, 10, `Add task test failed: ${error.message}`);
      return null;
    }
  }

  async testListTasks() {
    console.log('📋 Testing list tasks functionality...');
    
    try {
      const result = this.runCommand('node', ['index.js', 'list']);
      
      if (result.success) {
        const output = result.output.toLowerCase();
        const hasTasks = output.includes('task') || output.includes('todo') || output.includes('done');
        const hasColors = result.output.includes('[') && result.output.includes(']'); // Basic color indicator
        
        if (hasTasks) {
          let score = 8; // Base score for working list
          if (hasColors) score += 2; // Bonus for colored output
          this.addTest('List Tasks Functionality', score, 10, 'List command shows tasks with proper formatting');
          return true;
        } else {
          this.addTest('List Tasks Functionality', 5, 10, 'List command runs but may not show tasks correctly');
          return false;
        }
      } else {
        this.addTest('List Tasks Functionality', 0, 10, 'List command failed to execute');
        return false;
      }
    } catch (error) {
      this.addTest('List Tasks Functionality', 0, 10, `List tasks test failed: ${error.message}`);
      return false;
    }
  }

  async testMarkTaskDone(taskId) {
    console.log('✅ Testing mark task as done...');
    
    if (!taskId) {
      this.addTest('Mark Task Done', 0, 10, 'No task available to test (add task failed)');
      return false;
    }
    
    try {
      // First mark the task as done via CLI
      const result = this.runCommand('node', ['index.js', 'done', taskId]);
      
      if (result.success) {
        // Verify the task was actually marked as done in database
        const verifyScript = `
          const db = require('./db.js');
          const tasks = db.getAllTasks();
          const testTask = tasks.find(t => t.id == ${taskId});
          if (testTask && testTask.is_done === 1) {
            console.log('TASK_MARKED_DONE');
          } else {
            console.log('TASK_NOT_DONE');
          }
        `;
        
        fs.writeFileSync('verify-done.js', verifyScript);
        const verify = this.runCommand('node', ['verify-done.js']);
        fs.unlinkSync('verify-done.js');

        if (verify.output.includes('TASK_MARKED_DONE')) {
          this.addTest('Mark Task Done', 10, 10, 'Tasks can be marked as done and status persists in database');
          return true;
        } else {
          this.addTest('Mark Task Done', 5, 10, 'CLI command works but task status not updated in database');
          return false;
        }
      } else {
        this.addTest('Mark Task Done', 0, 10, 'Done command failed to execute');
        return false;
      }
    } catch (error) {
      this.addTest('Mark Task Done', 0, 10, `Mark task done test failed: ${error.message}`);
      return false;
    }
  }

  async testDeleteTask(taskId) {
    console.log('🗑️ Testing delete task functionality...');
    
    if (!taskId) {
      this.addTest('Delete Task', 0, 10, 'No task available to test (previous tests failed)');
      return false;
    }
    
    try {
      // First get current task count
      const countScript = `
        const db = require('./db.js');
        const tasks = db.getAllTasks();
        console.log('COUNT:' + tasks.length);
      `;
      
      fs.writeFileSync('count-tasks.js', countScript);
      const countBefore = this.runCommand('node', ['count-tasks.js']);
      fs.unlinkSync('count-tasks.js');
      
      const initialCount = parseInt(countBefore.output.split('COUNT:')[1]) || 0;

      // Delete the task via CLI
      const result = this.runCommand('node', ['index.js', 'delete', taskId]);
      
      if (result.success) {
        // Verify the task was actually deleted from database
        const verifyScript = `
          const db = require('./db.js');
          const tasks = db.getAllTasks();
          const testTask = tasks.find(t => t.id == ${taskId});
          console.log('COUNT_AFTER:' + tasks.length);
          console.log('TASK_EXISTS:' + (testTask ? 'YES' : 'NO'));
        `;
        
        fs.writeFileSync('verify-delete.js', verifyScript);
        const verify = this.runCommand('node', ['verify-delete.js']);
        fs.unlinkSync('verify-delete.js');

        const finalCount = parseInt(verify.output.split('COUNT_AFTER:')[1]) || 0;
        const taskExists = verify.output.includes('TASK_EXISTS:YES');

        if (!taskExists && finalCount < initialCount) {
          this.addTest('Delete Task', 10, 10, 'Tasks can be deleted and are removed from database');
          return true;
        } else {
          this.addTest('Delete Task', 5, 10, 'CLI command works but task may not be deleted from database');
          return false;
        }
      } else {
        this.addTest('Delete Task', 0, 10, 'Delete command failed to execute');
        return false;
      }
    } catch (error) {
      this.addTest('Delete Task', 0, 10, `Delete task test failed: ${error.message}`);
      return false;
    }
  }

  async testPersistence() {
    console.log('💾 Testing data persistence...');
    
    try {
      // Add a persistence test task
      this.runCommand('node', ['index.js', 'add', 'Persistence Test Task']);
      
      // Simulate new session by creating a new database instance
      const persistenceScript = `
        const db1 = require('./db.js');
        const tasks1 = db1.getAllTasks();
        const persistenceTask = tasks1.find(t => t.title === 'Persistence Test Task');
        
        // Simulate new application instance
        const Database = require('better-sqlite3');
        const newDb = new Database('tasks.db');
        const tasks2 = newDb.prepare('SELECT * FROM tasks WHERE title = ?').all('Persistence Test Task');
        
        if (persistenceTask && tasks2.length > 0) {
          console.log('PERSISTENCE_WORKS');
        } else {
          console.log('PERSISTENCE_FAILED');
        }
        newDb.close();
      `;
      
      fs.writeFileSync('persistence-test.js', persistenceScript);
      const result = this.runCommand('node', ['persistence-test.js']);
      fs.unlinkSync('persistence-test.js');

      if (result.output.includes('PERSISTENCE_WORKS')) {
        this.addTest('Data Persistence', 10, 10, 'Tasks persist between application sessions');
        return true;
      } else {
        this.addTest('Data Persistence', 5, 10, 'Data may not persist correctly between sessions');
        return false;
      }
    } catch (error) {
      this.addTest('Data Persistence', 0, 10, `Persistence test failed: ${error.message}`);
      return false;
    }
  }

  async testChalkUsage() {
    console.log('🎨 Testing chalk color usage...');
    
    try {
      const indexContent = fs.readFileSync('index.js', 'utf8');
      const usesChalk = indexContent.includes('chalk.green') || 
                       indexContent.includes('chalk.yellow') || 
                       indexContent.includes('chalk.cyan');
      
      const hasSuccess = indexContent.includes('chalk.green');
      const hasWarning = indexContent.includes('chalk.yellow');
      const hasHeading = indexContent.includes('chalk.cyan');

      let score = 0;
      if (usesChalk) score += 3;
      if (hasSuccess && hasWarning && hasHeading) score += 2;

      if (score >= 3) {
        this.addTest('Chalk Color Usage', score, 5, 'App uses chalk for colored output (success, warning, headings)');
      } else {
        this.addTest('Chalk Color Usage', score, 5, 'Limited or no chalk usage detected');
      }
    } catch (error) {
      this.addTest('Chalk Color Usage', 0, 5, `Chalk test failed: ${error.message}`);
    }
  }

  async testOutputReadability() {
    console.log('📝 Testing output readability...');
    
    try {
      const indexContent = fs.readFileSync('index.js', 'utf8');
      
      // Check for clear user feedback patterns
      const patterns = [
        /console\.log.*chalk/,
        /Added task/,
        /No tasks yet/,
        /Your tasks/,
        /Marked task.*done/,
        /Deleted task/,
        /No task found/
      ];
      
      const matches = patterns.filter(pattern => pattern.test(indexContent)).length;
      const score = (matches / patterns.length) * 10;
      
      if (score >= 6) {
        this.addTest('Output Readability', score, 10, 'Clear and informative messages for user actions');
      } else {
        this.addTest('Output Readability', score, 10, 'Some user messages may be unclear or missing');
      }
    } catch (error) {
      this.addTest('Output Readability', 0, 10, `Readability test failed: ${error.message}`);
    }
  }

  async testNpmTest() {
    console.log('🧪 Testing npm test configuration...');
    
    try {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      
      if (packageJson.scripts && packageJson.scripts.test) {
        // Try to run npm test
        const result = this.runCommand('npm', ['test']);
        
        if (result.success) {
          this.addTest('npm test', 5, 5, 'npm test runs successfully');
        } else {
          this.addTest('npm test', 2, 5, 'Test script exists but fails when run');
        }
      } else {
        this.addTest('npm test', 0, 5, 'No test script found in package.json');
      }
    } catch (error) {
      this.addTest('npm test', 0, 5, `npm test check failed: ${error.message}`);
    }
  }

  async testGitHubActions() {
    console.log('⚙️ Testing GitHub Actions configuration...');
    
    try {
      if (fs.existsSync('.github/workflows/cli-tests.yml')) {
        const workflowContent = fs.readFileSync('.github/workflows/cli-tests.yml', 'utf8');
        
        const hasNodeSetup = workflowContent.includes('actions/setup-node');
        const hasNpmInstall = workflowContent.includes('npm install');
        const hasCLITests = workflowContent.includes('node index.js');
        
        let score = 0;
        if (hasNodeSetup) score += 3;
        if (hasNpmInstall) score += 3;
        if (hasCLITests) score += 4;
        
        this.addTest('GitHub Actions', score, 10, 'GitHub Actions workflow configured');
      } else {
        this.addTest('GitHub Actions', 0, 10, 'No GitHub Actions workflow found');
      }
    } catch (error) {
      this.addTest('GitHub Actions', 0, 10, `GitHub Actions test failed: ${error.message}`);
    }
  }

  async testProjectStructure() {
    console.log('📁 Testing project structure...');
    
    try {
      const requiredFiles = [
        'package.json',
        'index.js', 
        'db.js',
        'README.md'
      ];
      
      let score = 0;
      const missingFiles = [];
      
      requiredFiles.forEach(file => {
        if (fs.existsSync(file)) {
          score += 2;
        } else {
          missingFiles.push(file);
        }
      });
      
      // Check for proper dependencies in package.json
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
      
      const requiredDeps = ['commander', 'better-sqlite3', 'chalk'];
      const missingDeps = requiredDeps.filter(dep => !deps[dep]);
      
      if (missingDeps.length === 0) {
        score += 2; // Bonus for correct dependencies
      } else {
        missingFiles.push(`dependencies: ${missingDeps.join(', ')}`);
      }
      
      if (score >= 6) {
        this.addTest('Project Structure', score, 10, 'Clean project structure with all required files');
      } else {
        this.addTest('Project Structure', score, 10, `Missing files/dependencies: ${missingFiles.join(', ')}`);
      }
    } catch (error) {
      this.addTest('Project Structure', 0, 10, `Project structure test failed: ${error.message}`);
    }
  }

  calculateCompetency() {
    const percentage = (this.totalScore / this.maxScore) * 100;
    
    // Key criteria from rubric (CLI commands + Database functions)
    const keyTests = this.results.tests.filter(test => 
      test.name.includes('Add Task') ||
      test.name.includes('List Tasks') || 
      test.name.includes('Mark Task Done') ||
      test.name.includes('Delete Task') ||
      test.name.includes('Database Setup') ||
      test.name.includes('Data Persistence')
    );
    
    const keyScore = keyTests.reduce((sum, test) => sum + test.score, 0);
    const keyMax = keyTests.reduce((sum, test) => sum + test.max, 0);
    const keyPercentage = keyMax > 0 ? (keyScore / keyMax) * 100 : 0;
    
    // Count competent criteria
    const competentCriteria = this.results.tests.filter(test => test.competent).length;
    const totalCriteria = this.results.tests.length;
    
    const isCompetent = percentage >= 60 && keyPercentage >= 60 && competentCriteria >= (totalCriteria * 0.6);
    
    this.results.summary = {
      total_score: this.totalScore,
      max_score: this.maxScore,
      percentage: percentage.toFixed(1),
      competency: isCompetent ? 'C' : 'NYC',
      key_criteria_percentage: keyPercentage.toFixed(1),
      competent_criteria: `${competentCriteria}/${totalCriteria}`,
      feedback: this.results.feedback
    };
  }

  generateReport() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 TASK MANAGER CLI - COMPETENCY ASSESSMENT');
    console.log('='.repeat(60));
    
    console.log('\n🔍 DETAILED RESULTS:');
    this.results.tests.forEach(test => {
      const status = test.competent ? '✅ COMPETENT' : '❌ NOT COMPETENT';
      console.log(`\n${test.name}: ${test.score}/${test.max} (${test.percentage}%) - ${status}`);
      if (test.details) {
        console.log(`   📝 ${test.details}`);
      }
    });
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 ASSESSMENT SUMMARY');
    console.log('='.repeat(60));
    
    console.log(`\n📈 SCORING:`);
    console.log(`Total Score: ${this.results.summary.total_score}/${this.results.summary.max_score}`);
    console.log(`Overall Percentage: ${this.results.summary.percentage}%`);
    console.log(`Key Criteria Percentage: ${this.results.summary.key_criteria_percentage}%`);
    console.log(`Competent Criteria: ${this.results.summary.competent_criteria}`);
    
    console.log(`\n🏆 COMPETENCY DECISION: ${this.results.summary.competency}`);
    
    if (this.results.summary.competency === 'C') {
      console.log('\n✅ CONGRATULATIONS! You have demonstrated workplace-ready skills.');
      console.log('Your Task Manager CLI meets the competency requirements.');
    } else {
      console.log('\n📝 AREAS FOR IMPROVEMENT:');
      console.log('• Ensure all CLI commands work without errors');
      console.log('• Verify database functions update data correctly');
      console.log('• Test that tasks persist between sessions');
      console.log('• Check that GitHub Actions workflow is configured');
      console.log('\n💡 You may resubmit after addressing these areas.');
    }
    
    // Save detailed report
    fs.writeFileSync('assessment-report.json', JSON.stringify(this.results, null, 2));
    console.log(`\n📄 Detailed report saved to: assessment-report.json`);
  }

  async cleanup() {
    // Clean up test database file
    try {
      if (fs.existsSync('tasks.db')) {
        fs.unlinkSync('tasks.db');
      }
      // Remove any temporary test files
      const tempFiles = ['table-test.js', 'verify-add.js', 'verify-done.js', 'verify-delete.js', 
                        'count-tasks.js', 'persistence-test.js'];
      tempFiles.forEach(file => {
        if (fs.existsSync(file)) fs.unlinkSync(file);
      });
    } catch (error) {
      // Ignore cleanup errors
    }
  }

  async grade() {
    try {
      console.log('🚀 Starting Task Manager CLI Assessment...\n');
      
      // Run all assessment tests
      await this.testDatabaseSetup();
      const taskId = await this.testAddTask();
      await this.testListTasks();
      await this.testMarkTaskDone(taskId);
      await this.testDeleteTask(taskId);
      await this.testPersistence();
      await this.testChalkUsage();
      await this.testOutputReadability();
      await this.testNpmTest();
      await this.testGitHubActions();
      await this.testProjectStructure();
      
      // Calculate final results
      this.calculateCompetency();
      
      // Generate report
      this.generateReport();
      
    } catch (error) {
      console.error('❌ Assessment failed:', error);
    } finally {
      await this.cleanup();
    }
  }
}

// Run the assessment
const grader = new TaskManagerGrader();
grader.grade();