import type { Roadmap } from '../types';

// Original roadmap text for AlgoStage.

export const AI_ML_ROADMAP: Roadmap = {
  id: 'ai-ml',
  title: 'AI & Machine Learning',
  tagline: 'From Python and the core math to classical ML, deep learning and building real applications on top of LLMs.',
  description:
    'For programmers who know basic Python and want a practical path into machine learning. You will build up the math you actually need, train and evaluate classical models, write neural networks in PyTorch, understand how transformers work, and then build LLM applications: prompting, retrieval-augmented generation, agents with tools, and evaluation. Every stage ends with a project you can put in a portfolio.',
  estimatedWeeks: 22,
  stages: [
    {
      id: 'python-math-foundations',
      title: 'Python & math foundations',
      description: 'Get comfortable with the numerical Python stack and the linear algebra, calculus and probability that ML is built on.',
      nodes: [
        {
          id: 'numpy-pandas',
          title: 'NumPy, pandas and plotting',
          kind: 'concept',
          summary:
            'Almost all ML code starts with arrays and tables. NumPy gives you fast vectorised maths on n-dimensional arrays, pandas gives you labelled tables for loading, cleaning and summarising data, and Matplotlib lets you see what is going on. Learn to think in whole-array operations instead of Python loops.',
          outcomes: [
            'Create, index, slice and reshape NumPy arrays and use broadcasting',
            'Load a CSV into a pandas DataFrame, handle missing values and group/aggregate',
            'Plot histograms, scatter plots and line charts to explore data',
            'Work in a Jupyter notebook and keep it runnable top to bottom',
          ],
          estimatedHours: 15,
          resources: [
            { title: 'NumPy: the absolute basics for beginners', url: 'https://numpy.org/doc/stable/user/absolute_beginners.html', type: 'Docs' },
            { title: '10 minutes to pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html', type: 'Docs' },
            { title: 'Kaggle Learn (Python, Pandas)', url: 'https://www.kaggle.com/learn', type: 'Course' },
          ],
        },
        {
          id: 'math-for-ml',
          title: 'Linear algebra, calculus and probability for ML',
          kind: 'concept',
          summary:
            'You do not need a maths degree, but you do need intuition for a few ideas. Vectors and matrices describe data and model weights, derivatives and gradients tell a model which way to adjust its weights, and probability lets you reason about uncertainty and noise. Aim for geometric intuition first and formulas second.',
          outcomes: [
            'Explain dot products, matrix multiplication and why shapes must line up',
            'Compute simple derivatives and describe a gradient as the direction of steepest increase',
            'Apply the chain rule to a composition of two or three functions',
            'Use mean, variance, conditional probability and the normal distribution in examples',
          ],
          estimatedHours: 20,
          resources: [
            { title: '3Blue1Brown: Linear algebra', url: 'https://www.3blue1brown.com/topics/linear-algebra', type: 'Video' },
            { title: '3Blue1Brown: Calculus', url: 'https://www.3blue1brown.com/topics/calculus', type: 'Video' },
            { title: 'Khan Academy: Statistics and probability', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'Course' },
          ],
        },
        {
          id: 'eda-project',
          title: 'Project: exploratory data analysis report',
          kind: 'project',
          summary: 'Pick a public dataset and produce a clean, reproducible notebook that answers real questions about it.',
          outcomes: ['Turn a raw dataset into clear findings backed by charts'],
          estimatedHours: 8,
          resources: [{ title: 'Kaggle Datasets', url: 'https://www.kaggle.com/datasets', type: 'Docs' }],
          projectBrief: {
            goal: 'Explore a public tabular dataset with at least 1,000 rows and present three data-backed findings in a Jupyter notebook.',
            requirements: [
              'The notebook runs top to bottom without errors after "Restart and run all"',
              'Missing values and obvious outliers are identified and each is handled with a stated reason',
              'At least four charts, each with a title, labelled axes and a one-sentence takeaway',
              'At least one computation uses vectorised NumPy or pandas operations instead of a Python loop',
              'A final section lists three findings and one open question',
            ],
            stretch: ['Compute a correlation matrix and discuss one misleading correlation', 'Write a small reusable cleaning function with a docstring'],
          },
        },
        {
          id: 'foundations-quiz',
          title: 'Foundations quiz',
          kind: 'quiz',
          summary: 'Check your array and maths intuition before moving on to models.',
          outcomes: ['Confirm readiness for classical ML'],
          estimatedHours: 0.5,
          resources: [{ title: '3Blue1Brown: Linear algebra', url: 'https://www.3blue1brown.com/topics/linear-algebra', type: 'Video' }],
          quiz: [
            {
              question: 'A matrix A has shape (3, 4) and B has shape (4, 2). What is the shape of A @ B?',
              options: ['(4, 4)', '(3, 2)', '(2, 3)', 'The product is undefined'],
              answer: 1,
              explanation: 'The inner dimensions (4 and 4) match and disappear, leaving the outer dimensions 3 and 2.',
            },
            {
              question: 'What does the gradient of a loss function with respect to the weights tell you?',
              options: [
                'The direction in weight space in which the loss increases fastest',
                'The final value of the loss',
                'The number of training examples',
                'The best learning rate',
              ],
              answer: 0,
              explanation: 'Gradient descent steps in the opposite direction of the gradient to reduce the loss.',
            },
            {
              question: 'Why is `arr * 2` on a NumPy array preferred over a Python for loop that doubles each element?',
              options: [
                'It uses less disk space',
                'It changes the array dtype',
                'The loop gives a different result',
                'It runs in optimised compiled code over the whole array, which is much faster',
              ],
              answer: 3,
              explanation: 'Vectorised operations avoid per-element Python overhead, often by one or two orders of magnitude.',
            },
            {
              question: 'P(A) = 0.5, P(B) = 0.4 and A and B are independent. What is P(A and B)?',
              options: ['0.9', '0.1', '0.2', '0.45'],
              answer: 2,
              explanation: 'For independent events the joint probability is the product: 0.5 x 0.4 = 0.2.',
            },
          ],
        },
      ],
    },
    {
      id: 'classical-ml',
      title: 'Classical machine learning',
      description: 'Learn the supervised learning workflow end to end and how to tell whether a model is actually good.',
      nodes: [
        {
          id: 'supervised-learning',
          title: 'Supervised learning: regression and classification',
          kind: 'concept',
          summary:
            'Supervised learning fits a function from input features to known labels. Start with linear regression for numbers and logistic regression for categories, since they are simple enough to understand completely and are strong baselines. Learn the fit/predict workflow, how loss functions measure error, and why features usually need scaling.',
          outcomes: [
            'Train linear and logistic regression models with scikit-learn',
            'Explain what a loss function is and name one for regression and one for classification',
            'Scale numeric features and one-hot encode categorical ones inside a Pipeline',
            'Describe overfitting and how regularisation counters it',
          ],
          estimatedHours: 12,
          resources: [
            { title: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', type: 'Course' },
            { title: 'scikit-learn: Getting started', url: 'https://scikit-learn.org/stable/getting_started.html', type: 'Docs' },
          ],
        },
        {
          id: 'model-evaluation',
          title: 'Model evaluation and validation',
          kind: 'concept',
          summary:
            'A model that scores well on its own training data has proven nothing. Hold out a test set, use cross-validation to choose settings, and pick metrics that match the real cost of mistakes: accuracy is misleading on imbalanced data, where precision, recall and ROC-AUC tell you more. Watch out for data leakage, which makes models look far better than they are.',
          outcomes: [
            'Split data into train, validation and test sets correctly',
            'Run k-fold cross-validation and a grid search over hyperparameters',
            'Read a confusion matrix and compute precision, recall and F1',
            'Spot common sources of data leakage',
          ],
          estimatedHours: 8,
          resources: [
            { title: 'scikit-learn: Cross-validation', url: 'https://scikit-learn.org/stable/modules/cross_validation.html', type: 'Docs' },
            { title: 'scikit-learn: Model evaluation', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html', type: 'Docs' },
          ],
        },
        {
          id: 'tabular-model-project',
          title: 'Project: end-to-end tabular classifier',
          kind: 'project',
          summary: 'Build, evaluate and explain a classifier on a real dataset, the way you would at work.',
          outcomes: ['Ship a reproducible model with an honest evaluation'],
          estimatedHours: 12,
          resources: [
            { title: 'scikit-learn: Pipelines and composite estimators', url: 'https://scikit-learn.org/stable/modules/compose.html', type: 'Docs' },
          ],
          projectBrief: {
            goal: 'Predict a binary outcome on a public tabular dataset (for example, customer churn or loan default) and report how well the model would really perform.',
            requirements: [
              'All preprocessing lives in a scikit-learn Pipeline so the test set never influences fitting',
              'A simple baseline (majority class or logistic regression) is reported for comparison',
              'At least two model types are compared using 5-fold cross-validation on the training set only',
              'The final model is evaluated once on a held-out test set with a confusion matrix, precision, recall and F1',
              'A short README explains which metric matters most for this problem and why',
            ],
            stretch: ['Tune the decision threshold for the chosen metric', 'Save the fitted pipeline and load it in a separate script to predict on new rows'],
          },
        },
        {
          id: 'classical-ml-quiz',
          title: 'Classical ML quiz',
          kind: 'quiz',
          summary: 'Check your understanding of the supervised learning workflow.',
          outcomes: ['Choose metrics and splits correctly'],
          estimatedHours: 0.5,
          resources: [{ title: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', type: 'Course' }],
          quiz: [
            {
              question: 'A fraud dataset is 99% legitimate transactions. A model predicts "legitimate" every time. What is its accuracy, and is it useful?',
              options: ['50%, useless', '99%, useful', '99%, but useless because it never catches fraud', '1%, useless'],
              answer: 2,
              explanation: 'Accuracy hides the minority class here; recall on fraud is 0, which is why imbalanced problems need other metrics.',
            },
            {
              question: 'Why should a feature scaler be fit only on the training data?',
              options: [
                'Fitting on all data leaks information from the test set into training',
                'Scalers cannot handle large datasets',
                'It makes training slower otherwise',
                'Test data does not need to be scaled',
              ],
              answer: 0,
              explanation: 'Test statistics would influence the model, so the test score would be optimistically biased.',
            },
            {
              question: 'Training accuracy is 99% but validation accuracy is 70%. What is the most likely problem?',
              options: ['Underfitting', 'A learning rate that is too small', 'Not enough features', 'Overfitting'],
              answer: 3,
              explanation: 'A large gap between training and validation performance means the model memorised training data instead of generalising.',
            },
            {
              question: 'Which task calls for logistic regression rather than linear regression?',
              options: [
                'Predicting a house price',
                'Predicting whether an email is spam',
                'Predicting tomorrow\'s temperature',
                'Predicting the number of daily visitors',
              ],
              answer: 1,
              explanation: 'Logistic regression outputs a probability for a class, which fits a yes/no label like spam.',
            },
          ],
        },
      ],
    },
    {
      id: 'ensembles-unsupervised',
      title: 'Trees, ensembles and unsupervised learning',
      description: 'Add the models that win on tabular data, and learn to find structure in data without labels.',
      nodes: [
        {
          id: 'trees-ensembles',
          title: 'Decision trees, random forests and gradient boosting',
          kind: 'concept',
          summary:
            'Decision trees split data with simple yes/no questions and are easy to interpret, but a single deep tree overfits. Random forests average many trees trained on random subsets, and gradient boosting adds trees one at a time to fix the previous errors. On tabular data, boosted trees are often the strongest model you can try.',
          outcomes: [
            'Train and visualise a decision tree and explain its splits',
            'Explain how bagging and boosting each reduce error',
            'Tune key hyperparameters such as depth, number of trees and learning rate',
            'Read feature importances and know their limitations',
          ],
          estimatedHours: 8,
          resources: [
            { title: 'scikit-learn: Ensemble methods', url: 'https://scikit-learn.org/stable/modules/ensemble.html', type: 'Docs' },
            { title: 'scikit-learn: Decision trees', url: 'https://scikit-learn.org/stable/modules/tree.html', type: 'Docs' },
          ],
        },
        {
          id: 'unsupervised-learning',
          title: 'Clustering and dimensionality reduction',
          kind: 'concept',
          summary:
            'Without labels you can still find groups and compress data. k-means groups points around centres, and PCA finds the directions along which the data varies most so you can keep fewer features or plot high-dimensional data in 2-D. These tools are also useful later for inspecting embeddings.',
          outcomes: [
            'Run k-means and choose k with the elbow method or silhouette score',
            'Apply PCA and interpret explained variance',
            'Visualise high-dimensional data in two dimensions',
          ],
          estimatedHours: 6,
          resources: [
            { title: 'scikit-learn: Clustering', url: 'https://scikit-learn.org/stable/modules/clustering.html', type: 'Docs' },
            { title: 'scikit-learn: Decomposition (PCA)', url: 'https://scikit-learn.org/stable/modules/decomposition.html', type: 'Docs' },
          ],
        },
        {
          id: 'ensembles-unsupervised-quiz',
          title: 'Ensembles and unsupervised quiz',
          kind: 'quiz',
          summary: 'Check how each method works and when to use it.',
          outcomes: ['Pick between bagging, boosting and unsupervised methods'],
          estimatedHours: 0.5,
          resources: [{ title: 'scikit-learn: Ensemble methods', url: 'https://scikit-learn.org/stable/modules/ensemble.html', type: 'Docs' }],
          quiz: [
            {
              question: 'How does a random forest reduce the overfitting of a single deep decision tree?',
              options: [
                'It uses only one feature',
                'It averages many trees trained on random samples of rows and features',
                'It limits every tree to depth 1',
                'It trains trees one after another to fix earlier errors',
              ],
              answer: 1,
              explanation: 'Averaging many decorrelated trees cancels out much of each tree\'s variance. Fixing earlier errors sequentially describes boosting.',
            },
            {
              question: 'What does PCA find?',
              options: [
                'Clusters of similar points',
                'The most important label',
                'Orthogonal directions that capture the most variance in the data',
                'The optimal number of features to delete at random',
              ],
              answer: 2,
              explanation: 'Projecting onto the top principal components keeps as much of the spread of the data as possible in fewer dimensions.',
            },
            {
              question: 'What does k-means need you to specify up front?',
              options: ['The number of clusters k', 'The labels of every point', 'A learning rate', 'The depth of the tree'],
              answer: 0,
              explanation: 'k-means is given k, then alternates between assigning points to the nearest centre and moving the centres.',
            },
          ],
        },
      ],
    },
    {
      id: 'deep-learning',
      title: 'Deep learning foundations',
      description: 'Understand how neural networks learn, then train them efficiently with PyTorch.',
      nodes: [
        {
          id: 'neural-networks-backprop',
          title: 'Neural networks and backpropagation',
          kind: 'concept',
          summary:
            'A neural network is a stack of linear layers with non-linear activations between them, trained by gradient descent. Backpropagation is the chain rule applied efficiently, from the loss back to every weight. Building a tiny autograd engine yourself is the fastest way to make this stop feeling like magic.',
          outcomes: [
            'Explain neurons, layers, activations and why non-linearity matters',
            'Trace forward and backward passes through a small network by hand',
            'Implement a minimal autograd engine and train a small network with it',
            'Describe how learning rate and batch size affect training',
          ],
          estimatedHours: 12,
          resources: [
            { title: '3Blue1Brown: Neural networks', url: 'https://www.3blue1brown.com/topics/neural-networks', type: 'Video' },
            { title: 'Andrej Karpathy: Neural Networks: Zero to Hero', url: 'https://karpathy.ai/zero-to-hero.html', type: 'Video' },
          ],
        },
        {
          id: 'pytorch-training',
          title: 'PyTorch and the training loop',
          kind: 'concept',
          summary:
            'PyTorch handles tensors, automatic differentiation and GPU execution so you can focus on the model. Every project uses the same skeleton: a Dataset and DataLoader, an nn.Module, a loss, an optimiser and a loop of forward, backward and step. Learn to monitor training and validation loss and to recognise when training has gone wrong.',
          outcomes: [
            'Build models with nn.Module and train them with a hand-written loop',
            'Use Dataset and DataLoader for batching and shuffling',
            'Move tensors and models to a GPU when one is available',
            'Plot training and validation curves and use early stopping',
          ],
          estimatedHours: 10,
          resources: [
            { title: 'PyTorch: Learn the Basics', url: 'https://pytorch.org/tutorials/beginner/basics/intro.html', type: 'Docs' },
            { title: 'Dive into Deep Learning', url: 'https://d2l.ai/', type: 'Book' },
            { title: 'fast.ai: Practical Deep Learning for Coders', url: 'https://course.fast.ai/', type: 'Course' },
          ],
        },
        {
          id: 'image-classifier-project',
          title: 'Project: image classifier from scratch',
          kind: 'project',
          summary: 'Train a convolutional network on a small image dataset with your own training loop.',
          outcomes: ['Write and debug a full PyTorch training pipeline'],
          estimatedHours: 10,
          resources: [{ title: 'PyTorch tutorials', url: 'https://pytorch.org/tutorials/', type: 'Docs' }],
          projectBrief: {
            goal: 'Train a convolutional neural network on Fashion-MNIST (or CIFAR-10) using a hand-written PyTorch training loop.',
            requirements: [
              'Data is split into training, validation and test sets, with the test set used only once at the end',
              'The training loop logs training and validation loss every epoch and saves a plot of both curves',
              'The best checkpoint (by validation accuracy) is saved and reloaded for the final test evaluation',
              'Test accuracy beats a plain fully connected network trained with the same budget',
              'A per-class accuracy table shows which classes are most often confused',
            ],
            stretch: ['Add data augmentation and measure its effect', 'Fine-tune a pretrained ResNet and compare'],
          },
        },
        {
          id: 'deep-learning-quiz',
          title: 'Deep learning quiz',
          kind: 'quiz',
          summary: 'Check your understanding of how networks train.',
          outcomes: ['Diagnose common training problems'],
          estimatedHours: 0.5,
          resources: [{ title: 'Dive into Deep Learning', url: 'https://d2l.ai/', type: 'Book' }],
          quiz: [
            {
              question: 'Why do neural networks need non-linear activation functions between layers?',
              options: [
                'To make training faster on GPUs',
                'To reduce the number of parameters',
                'To normalise the inputs',
                'Without them, stacked linear layers collapse into a single linear function',
              ],
              answer: 3,
              explanation: 'A composition of linear maps is still linear, so depth would add no expressive power.',
            },
            {
              question: 'In a standard PyTorch training step, why call optimizer.zero_grad()?',
              options: [
                'Gradients accumulate by default, so old gradients must be cleared before the next backward pass',
                'It resets the model weights',
                'It sets the learning rate to zero',
                'It moves the model to the CPU',
              ],
              answer: 0,
              explanation: 'loss.backward() adds into .grad, so skipping zero_grad mixes gradients from different batches.',
            },
            {
              question: 'Training loss keeps falling but validation loss starts rising. What should you do?',
              options: [
                'Increase the learning rate',
                'Train for many more epochs',
                'Stop early or add regularisation, since the model has started to overfit',
                'Remove the validation set',
              ],
              answer: 2,
              explanation: 'Diverging curves are the classic overfitting signal; early stopping, dropout, weight decay or more data all help.',
            },
            {
              question: 'What does backpropagation compute?',
              options: [
                'The best network architecture',
                'The gradient of the loss with respect to every parameter, using the chain rule',
                'The predictions for a batch',
                'The optimal learning rate',
              ],
              answer: 1,
              explanation: 'It reuses intermediate results from the forward pass to compute all parameter gradients in one backward sweep.',
            },
          ],
        },
      ],
    },
    {
      id: 'transformers',
      title: 'Embeddings, attention and transformers',
      description: 'Learn the architecture behind modern language models and how to use pretrained models.',
      nodes: [
        {
          id: 'attention-transformers',
          title: 'Tokens, embeddings and self-attention',
          kind: 'concept',
          summary:
            'Language models turn text into tokens, tokens into embedding vectors, and then let every position look at every other position through self-attention. Stacking attention and feed-forward blocks gives the transformer, which is trained to predict the next token. Writing a small GPT-style model yourself makes the ideas concrete.',
          outcomes: [
            'Explain tokenisation and why models see tokens rather than characters or words',
            'Describe embeddings as vectors where similar meanings are close together',
            'Explain queries, keys and values in self-attention',
            'Train a tiny character-level transformer and sample text from it',
          ],
          estimatedHours: 12,
          resources: [
            { title: 'Andrej Karpathy: Neural Networks: Zero to Hero', url: 'https://karpathy.ai/zero-to-hero.html', type: 'Video' },
            { title: '3Blue1Brown: Neural networks (includes transformers)', url: 'https://www.3blue1brown.com/topics/neural-networks', type: 'Video' },
            { title: 'Dive into Deep Learning: attention chapters', url: 'https://d2l.ai/', type: 'Book' },
          ],
        },
        {
          id: 'pretrained-models',
          title: 'Using and fine-tuning pretrained models',
          kind: 'concept',
          summary:
            'You rarely train a language model from scratch. Libraries like Hugging Face Transformers let you load a pretrained model and tokenizer in a few lines, run it on your data, and fine-tune it for a specific task. Learn when fine-tuning helps and when a good prompt to a larger model is enough.',
          outcomes: [
            'Load a pretrained model and tokenizer and run inference',
            'Fine-tune a small model for text classification',
            'Compare a fine-tuned small model with a zero-shot baseline',
          ],
          estimatedHours: 8,
          resources: [
            { title: 'Hugging Face Learn', url: 'https://huggingface.co/learn', type: 'Course' },
            { title: 'Hugging Face Transformers docs', url: 'https://huggingface.co/docs/transformers/index', type: 'Docs' },
          ],
        },
        {
          id: 'fine-tune-project',
          title: 'Project: fine-tune a text classifier',
          kind: 'project',
          summary: 'Fine-tune a small pretrained transformer and show it beats a classical baseline.',
          outcomes: ['Fine-tune and evaluate a transformer on your own task'],
          estimatedHours: 10,
          resources: [{ title: 'Hugging Face Datasets docs', url: 'https://huggingface.co/docs/datasets/index', type: 'Docs' }],
          projectBrief: {
            goal: 'Fine-tune a small pretrained transformer (for example, a DistilBERT-sized model) to classify short texts such as reviews or support tickets.',
            requirements: [
              'A TF-IDF plus logistic regression baseline is trained and scored on the same test split',
              'The fine-tuned model is evaluated with accuracy and macro F1 on a held-out test set',
              'Training settings (model name, epochs, learning rate, batch size, seed) are recorded so results can be reproduced',
              'At least ten misclassified test examples are listed with a short note on why each might be hard',
            ],
            stretch: ['Publish the model to the Hugging Face Hub with a model card', 'Wrap inference in a small web demo'],
          },
        },
        {
          id: 'transformers-quiz',
          title: 'Transformers quiz',
          kind: 'quiz',
          summary: 'Check your understanding of the core transformer ideas.',
          outcomes: ['Explain attention and embeddings in plain language'],
          estimatedHours: 0.5,
          resources: [{ title: 'Hugging Face Learn', url: 'https://huggingface.co/learn', type: 'Course' }],
          quiz: [
            {
              question: 'In self-attention, what determines how much one token attends to another?',
              options: [
                'The distance between them in the sentence only',
                'Their alphabetical order',
                'The similarity (dot product) between the first token\'s query and the second token\'s key',
                'A fixed table learned per word pair',
              ],
              answer: 2,
              explanation: 'Query-key scores are softmaxed into weights, which then mix the value vectors.',
            },
            {
              question: 'What is a decoder-only language model trained to do?',
              options: [
                'Predict the next token given the previous tokens',
                'Classify whole documents',
                'Translate between exactly two languages',
                'Sort tokens alphabetically',
              ],
              answer: 0,
              explanation: 'Next-token prediction over huge text corpora is the pretraining objective behind GPT-style models.',
            },
            {
              question: 'Two sentences have embedding vectors with a cosine similarity close to 1. What does that suggest?',
              options: ['They have the same length', 'They are in different languages', 'They share no words', 'They have similar meaning'],
              answer: 3,
              explanation: 'Embedding models place semantically similar texts close together, even when they use different words.',
            },
          ],
        },
      ],
    },
    {
      id: 'llm-apps',
      title: 'Building with LLMs: prompting and RAG',
      description: 'Use hosted LLMs through their APIs, and ground their answers in your own documents.',
      nodes: [
        {
          id: 'prompting-apis',
          title: 'Prompting and LLM APIs',
          kind: 'concept',
          summary:
            'Most LLM applications are a few well-designed API calls. Learn the structure of a chat request (system prompt, messages, parameters), how to write clear instructions with examples, and how to ask for structured output you can parse reliably. Treat prompts like code: version them and test them.',
          outcomes: [
            'Call an LLM API from Python with a system prompt and conversation history',
            'Write prompts with clear instructions, context and few-shot examples',
            'Request and validate structured (JSON) output',
            'Handle rate limits, retries and token budgets',
          ],
          estimatedHours: 6,
          resources: [
            { title: 'Anthropic documentation', url: 'https://docs.anthropic.com/', type: 'Docs' },
            { title: 'OpenAI platform documentation', url: 'https://platform.openai.com/docs', type: 'Docs' },
            { title: 'Prompt Engineering Guide', url: 'https://www.promptingguide.ai/', type: 'Article' },
          ],
        },
        {
          id: 'embeddings-rag',
          title: 'Embeddings and retrieval-augmented generation',
          kind: 'concept',
          summary:
            'An LLM only knows what was in its training data and what you put in the prompt. Retrieval-augmented generation (RAG) splits your documents into chunks, embeds them, retrieves the chunks most similar to a question, and passes them to the model as context. Most RAG quality problems come from chunking and retrieval, not from the model.',
          outcomes: [
            'Chunk documents and compute embeddings for them',
            'Store vectors and run nearest-neighbour search',
            'Build a prompt that includes retrieved context and asks for citations',
            'Measure retrieval quality separately from answer quality',
          ],
          estimatedHours: 8,
          resources: [
            { title: 'Sentence Transformers documentation', url: 'https://www.sbert.net/', type: 'Docs' },
            { title: 'FAISS (similarity search library)', url: 'https://github.com/facebookresearch/faiss', type: 'Docs' },
            { title: 'Hugging Face Learn', url: 'https://huggingface.co/learn', type: 'Course' },
          ],
        },
        {
          id: 'rag-project',
          title: 'Project: question answering over your own documents',
          kind: 'project',
          summary: 'Build a RAG app that answers questions about a document collection and cites its sources.',
          outcomes: ['Ship a working, measurable RAG pipeline'],
          estimatedHours: 14,
          resources: [
            { title: 'Anthropic documentation', url: 'https://docs.anthropic.com/', type: 'Docs' },
            { title: 'FastAPI documentation', url: 'https://fastapi.tiangolo.com/', type: 'Docs' },
          ],
          projectBrief: {
            goal: 'Build a question-answering service over a collection of at least 20 documents (for example, course notes or a project\'s docs) that grounds every answer in retrieved passages.',
            requirements: [
              'An ingestion script chunks and embeds all documents and can be rerun without creating duplicates',
              'Each answer includes citations pointing to the source document and chunk',
              'When no retrieved chunk is relevant, the system says it does not know instead of guessing',
              'A test set of at least 15 question/expected-source pairs reports retrieval hit rate at k = 5',
              'The service is exposed through a simple HTTP endpoint or command-line interface',
            ],
            stretch: ['Add hybrid search (keyword plus vector) and compare hit rates', 'Add a reranking step and measure its effect'],
          },
        },
        {
          id: 'llm-apps-quiz',
          title: 'Prompting and RAG quiz',
          kind: 'quiz',
          summary: 'Check your understanding of how LLM apps get their knowledge.',
          outcomes: ['Debug a RAG system methodically'],
          estimatedHours: 0.5,
          resources: [{ title: 'Prompt Engineering Guide', url: 'https://www.promptingguide.ai/', type: 'Article' }],
          quiz: [
            {
              question: 'What problem does retrieval-augmented generation mainly solve?',
              options: [
                'It makes the model run faster',
                'It gives the model relevant, up-to-date or private information at question time',
                'It removes the need for a prompt',
                'It retrains the model on your documents',
              ],
              answer: 1,
              explanation: 'RAG puts retrieved passages into the context window; the model weights are not changed.',
            },
            {
              question: 'A RAG system gives wrong answers. The right passage is not among the retrieved chunks. Where should you look first?',
              options: [
                'The chunking and retrieval step',
                'The model temperature',
                'The length of the final answer',
                'The font of the source documents',
              ],
              answer: 0,
              explanation: 'If the needed context is never retrieved, no prompt or model change can reliably fix the answer.',
            },
            {
              question: 'Why ask the model for structured JSON output in an application?',
              options: [
                'JSON makes the model smarter',
                'It reduces API cost to zero',
                'It hides the model\'s reasoning',
                'Your code can parse and validate the result reliably',
              ],
              answer: 3,
              explanation: 'Structured output turns free text into data you can check against a schema and use downstream.',
            },
          ],
        },
      ],
    },
    {
      id: 'agents-evaluation',
      title: 'Agents, tool use and evaluation',
      description: 'Let models call tools to take actions, and build the evaluations that tell you whether your system works.',
      nodes: [
        {
          id: 'tool-use-agents',
          title: 'Tool use and agents',
          kind: 'concept',
          summary:
            'With tool use, a model can ask your code to run a function (search, calculate, query a database) and then continue with the result. An agent is a loop that lets the model choose tools repeatedly until a task is done. Start with the simplest design that works, keep tools small and well described, and add guardrails such as step limits and confirmation for risky actions.',
          outcomes: [
            'Define tools with clear names, descriptions and input schemas',
            'Implement the request, tool call, tool result, response loop',
            'Choose between a fixed workflow and an open-ended agent loop',
            'Add step limits, logging and human confirmation for side effects',
          ],
          estimatedHours: 8,
          resources: [
            { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents', type: 'Article' },
            { title: 'Anthropic documentation', url: 'https://docs.anthropic.com/', type: 'Docs' },
            { title: 'Model Context Protocol', url: 'https://modelcontextprotocol.io/', type: 'Docs' },
          ],
        },
        {
          id: 'llm-evaluation',
          title: 'Evaluating LLM systems',
          kind: 'concept',
          summary:
            'LLM outputs vary, so "it looked fine when I tried it" is not evidence. Build a test set of realistic inputs with expected properties, score outputs with exact checks where possible and rubric-based LLM grading where not, and rerun the suite whenever you change a prompt, model or tool. Track cost and latency alongside quality.',
          outcomes: [
            'Write an evaluation set that covers typical, edge and adversarial cases',
            'Combine programmatic checks with rubric-based model grading',
            'Compare two prompt or model versions on the same suite',
            'Report quality, cost and latency together',
          ],
          estimatedHours: 6,
          resources: [
            { title: 'Anthropic documentation', url: 'https://docs.anthropic.com/', type: 'Docs' },
            { title: 'OpenAI platform documentation', url: 'https://platform.openai.com/docs', type: 'Docs' },
          ],
        },
        {
          id: 'agent-capstone',
          title: 'Capstone: a tool-using assistant with an eval suite',
          kind: 'project',
          summary: 'Build an assistant that uses tools to complete multi-step tasks, and prove it works with evaluations.',
          outcomes: ['Design, build and evaluate a complete LLM application'],
          estimatedHours: 20,
          resources: [
            { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents', type: 'Article' },
            { title: 'Model Context Protocol', url: 'https://modelcontextprotocol.io/', type: 'Docs' },
          ],
          projectBrief: {
            goal: 'Build an assistant for a narrow domain (for example, a study planner or a personal finance helper) that uses at least three tools to answer multi-step requests.',
            requirements: [
              'At least three tools with JSON input schemas, including one that reads data and one that performs a calculation',
              'The agent loop enforces a maximum number of steps and logs every tool call and result',
              'Any tool with side effects (writing or deleting data) asks for user confirmation first',
              'An evaluation suite of at least 20 tasks reports a pass rate, with each task checked programmatically or by a written rubric',
              'A README compares at least two prompt or model variants on the suite, including cost and latency',
            ],
            stretch: ['Expose the tools through an MCP server', 'Add a retrieval tool that reuses your RAG project'],
          },
        },
        {
          id: 'agents-evaluation-quiz',
          title: 'Agents and evaluation quiz',
          kind: 'quiz',
          summary: 'Check your understanding of tool use and evaluation practice.',
          outcomes: ['Design safer agents and trustworthy evals'],
          estimatedHours: 0.5,
          resources: [{ title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents', type: 'Article' }],
          quiz: [
            {
              question: 'In tool use, who actually executes the tool function?',
              options: [
                'The model runs the code inside its own weights',
                'The user types the result manually every time',
                'Your application runs it and sends the result back to the model',
                'The API provider runs arbitrary code on your servers',
              ],
              answer: 2,
              explanation: 'The model only produces a structured request to call a tool; your code decides whether and how to run it.',
            },
            {
              question: 'When should you prefer a fixed, predefined workflow over an open-ended agent loop?',
              options: [
                'When the steps are known in advance and predictability matters',
                'Never, agents are always better',
                'Only when no LLM is involved',
                'When you have no tools',
              ],
              answer: 0,
              explanation: 'Fixed workflows are cheaper, faster and easier to test; open-ended agents are worth their cost when steps cannot be predicted.',
            },
            {
              question: 'You changed a system prompt and three manual tries look better. What should you do before shipping?',
              options: [
                'Ship it, three tries is enough',
                'Increase the temperature',
                'Delete the old prompt so you cannot compare',
                'Run both prompt versions on your evaluation suite and compare scores',
              ],
              answer: 3,
              explanation: 'A handful of examples cannot reveal regressions; a fixed suite gives a fair comparison.',
            },
            {
              question: 'Why add a maximum step count to an agent loop?',
              options: [
                'It improves answer accuracy automatically',
                'It prevents runaway loops that burn cost and time when the agent gets stuck',
                'The API requires it',
                'It disables tool use',
              ],
              answer: 1,
              explanation: 'Agents can repeat failing actions indefinitely, so a hard limit bounds cost and surfaces the failure.',
            },
          ],
        },
      ],
    },
  ],
};
